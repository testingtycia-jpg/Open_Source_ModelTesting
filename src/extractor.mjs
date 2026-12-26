import fs from "node:fs";
import path from "node:path";
import AdmZip from "adm-zip";
import { GoogleGenAI } from "@google/genai";
import { FIR_SCHEMA } from "./schema.mjs";

const SUPPORTED_IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);
const SUPPORTED_PDF_EXT = ".pdf";

const MIME_MAP = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
};

const EXTRACTION_PROMPT = `You are an expert Indian Police & Legal Document Analyst.
You are given one or more pages (PDF or photographed/scanned images) of an Indian Police case file.
The pages may contain:
- A formal First Information Report (FIR / I.I.F.-I under Section 173 BNSS or Section 154 CrPC)
- Police memos such as Reasons/Grounds of Arrest (गिरफ्तारी के आधार की सूचना), Seizure Memos, Statements, or e-FIRs
- Bilingual text in English, Hindi (Devanagari), and Hinglish transliteration.

Carefully read EVERY page and extract all available information into the 7 structured sections defined in the JSON schema:
1. Police Station
2. FIR Registration Details
3. Complainant Information
4. Incident Details
5. Alleged Offence (translate/summarize Hindi/Hinglish narratives clearly into English while preserving exact names, dates, MLC/hospital/bank account numbers, and exhibit details)
6. Applicable Legal Sections (Acts & Sections with brief context)
7. Statements and Other Record Information (statements, arrest/custody details, seized exhibits/evidence, action taken, dispatch/special messenger details)

Rules:
- If a field is genuinely not present in any of the provided pages, output "Not mentioned".
- Preserve exact spellings of names, FIR numbers, GD/DD numbers, phone numbers, dates, and addresses.
- Combine information across all pages of the case (e.g., if page 1 is an Arrest Memo and page 2 is the FIR, merge both cleanly).`;

function naturalSort(a, b) {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
}

/**
 * Unpacks a single uploaded/downloaded file (.pdf, .zip, or image) into previewable files
 * inside `caseAssetDir` and returns an array of `{ filePath, fileName, ext, mimeType }`.
 */
export function prepareCaseAssets(inputFilePath, originalName, caseAssetDir) {
  fs.mkdirSync(caseAssetDir, { recursive: true });
  const ext = path.extname(originalName || inputFilePath).toLowerCase();
  const assets = [];

  if (ext === ".zip") {
    const zip = new AdmZip(inputFilePath);
    const entries = zip
      .getEntries()
      .filter((e) => !e.isDirectory)
      .filter((e) => {
        const name = e.entryName;
        if (name.includes("__MACOSX") || path.basename(name).startsWith(".")) return false;
        const entryExt = path.extname(name).toLowerCase();
        return SUPPORTED_IMAGE_EXTS.has(entryExt) || entryExt === SUPPORTED_PDF_EXT;
      })
      .sort((a, b) => naturalSort(a.entryName, b.entryName));

    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      const base = path.basename(entry.entryName);
      const safeName = `${String(i + 1).padStart(2, "0")}_${base.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const destPath = path.join(caseAssetDir, safeName);
      fs.writeFileSync(destPath, entry.getData());
      const entryExt = path.extname(base).toLowerCase();
      assets.push({
        filePath: destPath,
        fileName: base,
        storedName: safeName,
        ext: entryExt,
        mimeType: MIME_MAP[entryExt],
      });
    }
  } else if (SUPPORTED_IMAGE_EXTS.has(ext) || ext === SUPPORTED_PDF_EXT) {
    const safeName = `01_${path.basename(originalName || inputFilePath).replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const destPath = path.join(caseAssetDir, safeName);
    fs.copyFileSync(inputFilePath, destPath);
    assets.push({
      filePath: destPath,
      fileName: path.basename(originalName || inputFilePath),
      storedName: safeName,
      ext,
      mimeType: MIME_MAP[ext],
    });
  } else {
    throw new Error(`Unsupported file type: ${ext}. Supported: .pdf, .zip, .jpg, .jpeg, .png, .webp`);
  }

  if (assets.length === 0) {
    throw new Error("No supported PDF or image files found inside the archive.");
  }

  return assets;
}

async function extractWithGemini(assets, apiKey) {
  const ai = new GoogleGenAI({ apiKey });
  const parts = [{ text: EXTRACTION_PROMPT }];

  // Limit inline payload if a huge zip has many images (take up to 16 pages)
  const selectedAssets = assets.slice(0, 16);
  for (const asset of selectedAssets) {
    const bytes = fs.readFileSync(asset.filePath);
    parts.push({
      inlineData: {
        mimeType: asset.mimeType,
        data: bytes.toString("base64"),
      },
    });
  }

  const modelsToTry = ["gemini-3.5-flash-lite"];
  let lastErr;
  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [{ role: "user", parts }],
        config: {
          responseMimeType: "application/json",
          responseJsonSchema: FIR_SCHEMA,
          temperature: 0.1,
        },
      });
      const parsed = JSON.parse(response.text);
      return { extracted: parsed, method: `Gemini Multimodal (${model})` };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

async function extractOfflinePdfFallback(assets) {
  const pdfAssets = assets.filter((a) => a.ext === ".pdf");
  if (pdfAssets.length === 0) {
    throw new Error(
      "GEMINI_API_KEY is required for image/scanned FIR extraction. Set GEMINI_API_KEY or provide it in Settings."
    );
  }

  const pdfParseModule = await import("pdf-parse");
  const pdfParse = pdfParseModule.default || pdfParseModule;
  const buffer = fs.readFileSync(pdfAssets[0].filePath);
  const data = await pdfParse(buffer);
  const text = data.text || "";

  const match = (regex) => {
    const m = text.match(regex);
    return m && m[1] ? m[1].trim() : "Not mentioned";
  };

  return {
    method: "Offline PDF Regex Parser",
    extracted: {
      document_types_detected: ["FIR I.I.F.-I (PDF)"],
      police_station: {
        police_station_name: match(/P\.S\.\s*\([^)]*\)\s*:\s*([^\n\r]+)/i),
        district: match(/1\s*District\s*\([^)]*\)\s*:\s*([^\n\r]+?)(?:Year|$)/i),
        state_or_ut: "Not mentioned",
        beat_number: match(/Beat No[^\n\r]*\)\s*([^\n\r]+)/i),
        contact_details: "Not mentioned",
      },
      fir_registration_details: {
        fir_number: match(/FIR No\.?\s*\([^)]*\)\s*:\s*([^\n\r\s]+)/i),
        year: match(/Year\s*\([^)]*\)\s*:\s*(\d{4})/i),
        fir_date_and_time: match(/Date\s*&\s*Time of FIR[^:]*:\s*([^\n\r]+)/i),
        gd_or_dd_entry_number: match(/Entry No\.?\s*\([^)]*\)\s*([^\n\r\s]+)/i),
        gd_date_and_time: match(/General Diary Reference[\s\S]*?Date\/Time\s*([^\n\r]+)/i),
        type_of_information: match(/Type of Information\s*\([^)]*\)\s*([^\n\r]+)/i),
        investigating_officer: "See FIR narrative",
        duty_officer_or_recorded_by: "See FIR narrative",
      },
      complainant_information: {
        name: match(/\(a\s*Name\s*\([^)]*\)\s*:?\s*([^\n\r]+)/i),
        parent_or_spouse_name: "Not mentioned",
        dob_or_age: match(/Date\/Year of Birth\s*\([^)]*\)\s*([^\n\r]+?)(?:Nationality|$)/i),
        nationality: match(/Nationality\s*\([^)]*\)\s*:\s*([^\n\r]+)/i),
        occupation: match(/\(d\s*Occupation\s*([^\n\r]+)/i),
        address: match(/\(e\s*Address\s*([\s\S]*?)(?:7\.\s*Details|$)/i).replace(/\s+/g, " "),
        phone_or_email: "Not mentioned",
        passport_or_id_details: "Not mentioned",
      },
      incident_details: {
        occurrence_date_from: match(/Date From\s*\([^)]*\)\s*:\s*([^\s\n\r]+)/i),
        occurrence_date_to: match(/Date To\s*\([^)]*\)\s*:\s*([^\s\n\r]+)/i),
        occurrence_day: match(/\(a\s*Day\s*\([^)]*\)\s*:\s*([^\s\n\r]+)/i),
        occurrence_time_from: match(/Time From\s*\([^)]*\)\s*:\s*([^\n\r]+?)(?:Time To|$)/i),
        occurrence_time_to: match(/Time To\s*\([^)]*\)\s*:\s*([^\n\r]+)/i),
        information_received_date_time: match(/Information received at P\.S\.[^\n\r]*Date\([^)]*\)\s*:\s*([^\n\r]+)/i),
        reason_for_delay: match(/Reason for delay[\s\S]*?:\s*([^\n\r]+)/i),
        place_of_occurrence: match(/\(b\s*Address\s*([^\n\r]+)/i),
        distance_and_direction_from_ps: match(/Direction and Distance from P\.S[^\n\r]*\)\s*([^\n\r]+?)(?:Beat|$)/i),
        outside_ps_limit_details: "Not mentioned",
      },
      alleged_offence: {
        offence_summary: text.slice(0, 1500),
        accused_details: [],
        victim_or_deceased_details: "See FIR narrative",
        properties_stolen_or_involved: "Not mentioned",
        inquest_or_ud_case_no: "Not mentioned",
      },
      applicable_legal_sections: {
        raw_sections_text: match(/2\.\s*Act\(s\)[\s\S]*?(?=3\.\s*Occurrence)/i).replace(/\s+/g, " "),
        sections_list: [],
      },
      statements_and_other_records: {
        statements_summary: "See full PDF text",
        arrest_and_custody_details: "Not mentioned",
        seized_exhibits_and_evidence: [],
        action_taken: match(/13\.?\s*Action Taken[\s\S]{0,400}/i).replace(/\s+/g, " "),
        dispatch_and_other_records: "Not mentioned",
      },
    },
  };
}

export async function extractFirCase({ inputFilePath, originalName, caseId, caseAssetDir, apiKeyOverride }) {
  const assets = prepareCaseAssets(inputFilePath, originalName, caseAssetDir);
  const apiKey = apiKeyOverride || process.env.GEMINI_API_KEY;

  let result;
  if (apiKey) {
    result = await extractWithGemini(assets, apiKey);
  } else {
    result = await extractOfflinePdfFallback(assets);
  }

  return {
    id: caseId,
    fileName: originalName,
    extractedAt: new Date().toISOString(),
    method: result.method,
    assets: assets.map((a) => ({
      fileName: a.fileName,
      storedName: a.storedName,
      mimeType: a.mimeType,
      url: `/previews/${caseId}/${a.storedName}`,
    })),
    extracted: result.extracted,
  };
}
