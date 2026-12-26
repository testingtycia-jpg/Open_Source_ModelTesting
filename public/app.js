const STORAGE_CASES_KEY = "fir_structurer_cases_v1";
const STORAGE_API_KEY = "fir_structurer_gemini_key";
const DEFAULT_FOLDER_ID = "1GJhpRsydkT-8sJUxJqillKzNIQb45IK1";

const state = {
  staticMode: false,
  driveFiles: [],
  cases: [],
  currentCase: null,
  apiKeyOverride: localStorage.getItem(STORAGE_API_KEY) || "",
};

const els = {
  geminiStatus: document.getElementById("geminiStatus"),
  driveStatus: document.getElementById("driveStatus"),
  apiKeyBtn: document.getElementById("apiKeyBtn"),
  apiKeyModal: document.getElementById("apiKeyModal"),
  apiKeyInput: document.getElementById("apiKeyInput"),
  saveApiKeyBtn: document.getElementById("saveApiKeyBtn"),
  cancelApiKeyBtn: document.getElementById("cancelApiKeyBtn"),
  dropzone: document.getElementById("dropzone"),
  fileInput: document.getElementById("fileInput"),
  folderInput: document.getElementById("folderInput"),
  loadDriveBtn: document.getElementById("loadDriveBtn"),
  driveSearch: document.getElementById("driveSearch"),
  driveList: document.getElementById("driveList"),
  driveCount: document.getElementById("driveCount"),
  casesSearch: document.getElementById("casesSearch"),
  casesList: document.getElementById("casesList"),
  casesCount: document.getElementById("casesCount"),
  loadingOverlay: document.getElementById("loadingOverlay"),
  loadingText: document.getElementById("loadingText"),
  emptyState: document.getElementById("emptyState"),
  caseView: document.getElementById("caseView"),
  caseMethod: document.getElementById("caseMethod"),
  caseDocTypes: document.getElementById("caseDocTypes"),
  caseTitle: document.getElementById("caseTitle"),
  caseMeta: document.getElementById("caseMeta"),
  toggleSourceBtn: document.getElementById("toggleSourceBtn"),
  assetCount: document.getElementById("assetCount"),
  sourceDrawer: document.getElementById("sourceDrawer"),
  closeSourceBtn: document.getElementById("closeSourceBtn"),
  sourceGallery: document.getElementById("sourceGallery"),
  sectionsContainer: document.getElementById("sectionsContainer"),
  printBtn: document.getElementById("printBtn"),
};

const BROWSER_FIR_SCHEMA = {
  type: "OBJECT",
  properties: {
    document_types_detected: { type: "ARRAY", items: { type: "STRING" } },
    police_station: {
      type: "OBJECT",
      properties: {
        police_station_name: { type: "STRING" },
        district: { type: "STRING" },
        state_or_ut: { type: "STRING" },
        beat_number: { type: "STRING" },
        contact_details: { type: "STRING" },
      },
      required: ["police_station_name", "district", "state_or_ut", "beat_number", "contact_details"],
    },
    fir_registration_details: {
      type: "OBJECT",
      properties: {
        fir_number: { type: "STRING" },
        year: { type: "STRING" },
        fir_date_and_time: { type: "STRING" },
        gd_or_dd_entry_number: { type: "STRING" },
        gd_date_and_time: { type: "STRING" },
        type_of_information: { type: "STRING" },
        investigating_officer: { type: "STRING" },
        duty_officer_or_recorded_by: { type: "STRING" },
      },
      required: [
        "fir_number", "year", "fir_date_and_time", "gd_or_dd_entry_number",
        "gd_date_and_time", "type_of_information", "investigating_officer", "duty_officer_or_recorded_by",
      ],
    },
    complainant_information: {
      type: "OBJECT",
      properties: {
        name: { type: "STRING" },
        parent_or_spouse_name: { type: "STRING" },
        dob_or_age: { type: "STRING" },
        nationality: { type: "STRING" },
        occupation: { type: "STRING" },
        address: { type: "STRING" },
        phone_or_email: { type: "STRING" },
        passport_or_id_details: { type: "STRING" },
      },
      required: [
        "name", "parent_or_spouse_name", "dob_or_age", "nationality",
        "occupation", "address", "phone_or_email", "passport_or_id_details",
      ],
    },
    incident_details: {
      type: "OBJECT",
      properties: {
        occurrence_date_from: { type: "STRING" },
        occurrence_date_to: { type: "STRING" },
        occurrence_day: { type: "STRING" },
        occurrence_time_from: { type: "STRING" },
        occurrence_time_to: { type: "STRING" },
        information_received_date_time: { type: "STRING" },
        reason_for_delay: { type: "STRING" },
        place_of_occurrence: { type: "STRING" },
        distance_and_direction_from_ps: { type: "STRING" },
        outside_ps_limit_details: { type: "STRING" },
      },
      required: [
        "occurrence_date_from", "occurrence_date_to", "occurrence_day", "occurrence_time_from",
        "occurrence_time_to", "information_received_date_time", "reason_for_delay",
        "place_of_occurrence", "distance_and_direction_from_ps", "outside_ps_limit_details",
      ],
    },
    alleged_offence: {
      type: "OBJECT",
      properties: {
        offence_summary: { type: "STRING" },
        accused_details: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              name: { type: "STRING" },
              parentage_or_relation: { type: "STRING" },
              age: { type: "STRING" },
              address: { type: "STRING" },
              role_or_status: { type: "STRING" },
            },
            required: ["name", "parentage_or_relation", "age", "address", "role_or_status"],
          },
        },
        victim_or_deceased_details: { type: "STRING" },
        properties_stolen_or_involved: { type: "STRING" },
        inquest_or_ud_case_no: { type: "STRING" },
      },
      required: [
        "offence_summary", "accused_details", "victim_or_deceased_details",
        "properties_stolen_or_involved", "inquest_or_ud_case_no",
      ],
    },
    applicable_legal_sections: {
      type: "OBJECT",
      properties: {
        raw_sections_text: { type: "STRING" },
        sections_list: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              act: { type: "STRING" },
              section: { type: "STRING" },
              brief_context: { type: "STRING" },
            },
            required: ["act", "section", "brief_context"],
          },
        },
      },
      required: ["raw_sections_text", "sections_list"],
    },
    statements_and_other_records: {
      type: "OBJECT",
      properties: {
        statements_summary: { type: "STRING" },
        arrest_and_custody_details: { type: "STRING" },
        seized_exhibits_and_evidence: { type: "ARRAY", items: { type: "STRING" } },
        action_taken: { type: "STRING" },
        dispatch_and_other_records: { type: "STRING" },
      },
      required: [
        "statements_summary", "arrest_and_custody_details", "seized_exhibits_and_evidence",
        "action_taken", "dispatch_and_other_records",
      ],
    },
  },
  required: [
    "document_types_detected", "police_station", "fir_registration_details",
    "complainant_information", "incident_details", "alleged_offence",
    "applicable_legal_sections", "statements_and_other_records",
  ],
};

const EXTRACTION_PROMPT = `You are an expert Indian Police & Legal Document Analyst.
Extract all available information from the provided FIR / Police case pages (PDF or photographed/scanned images, bilingual English/Hindi/Hinglish) into the 7 structured sections defined in the JSON schema:
1. Police Station
2. FIR Registration Details
3. Complainant Information
4. Incident Details
5. Alleged Offence (translate/summarize Hindi/Hinglish narratives clearly into English while preserving exact names, dates, MLC/hospital/bank details)
6. Applicable Legal Sections
7. Statements and Other Record Information
If a field is not present in any page, output "Not mentioned".`;

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatBytes(bytes) {
  const n = Number(bytes || 0);
  if (!n) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

function setLoading(show, text = "Extracting FIR document into 7 sections...") {
  els.loadingText.textContent = text;
  els.loadingOverlay.classList.toggle("hidden", !show);
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function getExt(name) {
  const idx = name.lastIndexOf(".");
  return idx >= 0 ? name.slice(idx).toLowerCase() : "";
}

const MIME_MAP = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
};

async function extractInBrowser(file) {
  const apiKey = state.apiKeyOverride;
  if (!apiKey) {
    els.apiKeyModal.classList.remove("hidden");
    throw new Error("Please enter your Gemini API Key (click 'API Key' at top right) to extract files directly in the browser.");
  }

  const ext = getExt(file.name);
  const assets = [];

  if (ext === ".zip") {
    if (!window.JSZip) throw new Error("JSZip library failed to load.");
    const zip = await window.JSZip.loadAsync(file);
    const entries = Object.values(zip.files)
      .filter((f) => !f.dir && !f.name.includes("__MACOSX") && !f.name.split("/").pop().startsWith("."))
      .filter((f) => Boolean(MIME_MAP[getExt(f.name)]))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));

    for (const entry of entries.slice(0, 16)) {
      const buf = await entry.async("arraybuffer");
      const mimeType = MIME_MAP[getExt(entry.name)];
      const blob = new Blob([buf], { type: mimeType });
      assets.push({
        fileName: entry.name.split("/").pop(),
        mimeType,
        base64: arrayBufferToBase64(buf),
        url: URL.createObjectURL(blob),
      });
    }
  } else if (MIME_MAP[ext]) {
    const buf = await file.arrayBuffer();
    const mimeType = MIME_MAP[ext];
    assets.push({
      fileName: file.name,
      mimeType,
      base64: arrayBufferToBase64(buf),
      url: URL.createObjectURL(file),
    });
  } else {
    throw new Error(`Unsupported file type: ${ext}`);
  }

  if (assets.length === 0) {
    throw new Error("No supported PDF or image files found inside the archive.");
  }

  const parts = [{ text: EXTRACTION_PROMPT }];
  for (const a of assets) {
    parts.push({ inlineData: { mimeType: a.mimeType, data: a.base64 } });
  }

  const resp = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: BROWSER_FIR_SCHEMA,
          temperature: 0.1,
        },
      }),
    }
  );

  const json = await resp.json();
  if (!resp.ok) {
    throw new Error(json?.error?.message || `Gemini API HTTP ${resp.status}`);
  }
  const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Empty response from Gemini API.");

  const record = {
    id: crypto.randomUUID().slice(0, 8),
    fileName: file.name,
    extractedAt: new Date().toISOString(),
    method: "Browser Gemini (gemini-3.5-flash-lite)",
    assets: assets.map((a) => ({ fileName: a.fileName, mimeType: a.mimeType, url: a.url })),
    extracted: JSON.parse(text),
  };

  state.cases.unshift(record);
  saveStaticCases();
  return record;
}

function saveStaticCases() {
  try {
    const serializable = state.cases.map((c) => ({
      ...c,
      assets: (c.assets || []).filter((a) => !String(a.url || "").startsWith("blob:")),
    }));
    localStorage.setItem(STORAGE_CASES_KEY, JSON.stringify(serializable));
  } catch {
    // ignore quota errors
  }
}

function buildMarkdown(record) {
  const d = record.extracted;
  return [
    `# FIR Extraction Report: ${record.fileName}`,
    `- **Extracted At:** ${record.extractedAt}`,
    `- **Extraction Method:** ${record.method}`,
    `- **Document Types:** ${(d.document_types_detected || []).join(", ") || "N/A"}`,
    "",
    "## 1. Police Station",
    `- **Police Station Name:** ${d.police_station.police_station_name}`,
    `- **District:** ${d.police_station.district}`,
    `- **State / UT:** ${d.police_station.state_or_ut}`,
    `- **Beat Number:** ${d.police_station.beat_number}`,
    `- **Contact Details:** ${d.police_station.contact_details}`,
    "",
    "## 2. FIR Registration Details",
    `- **FIR Number:** ${d.fir_registration_details.fir_number}`,
    `- **Year:** ${d.fir_registration_details.year}`,
    `- **FIR Date & Time:** ${d.fir_registration_details.fir_date_and_time}`,
    `- **GD / DD Entry No.:** ${d.fir_registration_details.gd_or_dd_entry_number}`,
    `- **GD Date & Time:** ${d.fir_registration_details.gd_date_and_time}`,
    `- **Type of Information:** ${d.fir_registration_details.type_of_information}`,
    `- **Investigating Officer:** ${d.fir_registration_details.investigating_officer}`,
    `- **Duty Officer / Recorded By:** ${d.fir_registration_details.duty_officer_or_recorded_by}`,
    "",
    "## 3. Complainant Information",
    `- **Name:** ${d.complainant_information.name}`,
    `- **Parent / Spouse Name:** ${d.complainant_information.parent_or_spouse_name}`,
    `- **DOB / Age:** ${d.complainant_information.dob_or_age}`,
    `- **Nationality:** ${d.complainant_information.nationality}`,
    `- **Occupation:** ${d.complainant_information.occupation}`,
    `- **Address:** ${d.complainant_information.address}`,
    `- **Phone / Email:** ${d.complainant_information.phone_or_email}`,
    `- **Passport / ID Details:** ${d.complainant_information.passport_or_id_details}`,
    "",
    "## 4. Incident Details",
    `- **Occurrence Date From:** ${d.incident_details.occurrence_date_from}`,
    `- **Occurrence Date To:** ${d.incident_details.occurrence_date_to}`,
    `- **Occurrence Day:** ${d.incident_details.occurrence_day}`,
    `- **Occurrence Time From:** ${d.incident_details.occurrence_time_from}`,
    `- **Occurrence Time To:** ${d.incident_details.occurrence_time_to}`,
    `- **Information Received:** ${d.incident_details.information_received_date_time}`,
    `- **Reason for Delay:** ${d.incident_details.reason_for_delay}`,
    `- **Place of Occurrence:** ${d.incident_details.place_of_occurrence}`,
    `- **Distance & Direction from PS:** ${d.incident_details.distance_and_direction_from_ps}`,
    `- **Outside PS Limit Details:** ${d.incident_details.outside_ps_limit_details}`,
    "",
    "## 5. Alleged Offence",
    d.alleged_offence.offence_summary,
    "",
    "### Accused Details",
    ...(d.alleged_offence.accused_details.length
      ? d.alleged_offence.accused_details.map(
          (a, i) => `${i + 1}. **${a.name}** (${a.role_or_status}) | Parentage: ${a.parentage_or_relation} | Age: ${a.age} | Address: ${a.address}`
        )
      : ["- None listed"]),
    "",
    `- **Victim / Deceased Details:** ${d.alleged_offence.victim_or_deceased_details}`,
    `- **Properties Stolen / Involved:** ${d.alleged_offence.properties_stolen_or_involved}`,
    `- **Inquest / UD Case No.:** ${d.alleged_offence.inquest_or_ud_case_no}`,
    "",
    "## 6. Applicable Legal Sections",
    `- **Raw Sections:** ${d.applicable_legal_sections.raw_sections_text}`,
    ...d.applicable_legal_sections.sections_list.map((s) => `- **${s.act} — Sec. ${s.section}:** ${s.brief_context}`),
    "",
    "## 7. Statements and Other Record Information",
    `- **Statements Summary:** ${d.statements_and_other_records.statements_summary}`,
    `- **Arrest & Custody Details:** ${d.statements_and_other_records.arrest_and_custody_details}`,
    `- **Seized Exhibits / Evidence:** ${(d.statements_and_other_records.seized_exhibits_and_evidence || []).join("; ") || "None"}`,
    `- **Action Taken:** ${d.statements_and_other_records.action_taken}`,
    `- **Dispatch & Other Records:** ${d.statements_and_other_records.dispatch_and_other_records}`,
  ].join("\n");
}

function buildCsv(record) {
  const d = record.extracted;
  const rows = [
    ["Section", "Field", "Value"],
    ["1. Police Station", "Police Station Name", d.police_station.police_station_name],
    ["1. Police Station", "District", d.police_station.district],
    ["1. Police Station", "State / UT", d.police_station.state_or_ut],
    ["1. Police Station", "Beat Number", d.police_station.beat_number],
    ["1. Police Station", "Contact Details", d.police_station.contact_details],
    ["2. FIR Registration Details", "FIR Number", d.fir_registration_details.fir_number],
    ["2. FIR Registration Details", "Year", d.fir_registration_details.year],
    ["2. FIR Registration Details", "FIR Date & Time", d.fir_registration_details.fir_date_and_time],
    ["2. FIR Registration Details", "GD / DD Entry No.", d.fir_registration_details.gd_or_dd_entry_number],
    ["2. FIR Registration Details", "GD Date & Time", d.fir_registration_details.gd_date_and_time],
    ["2. FIR Registration Details", "Type of Information", d.fir_registration_details.type_of_information],
    ["2. FIR Registration Details", "Investigating Officer", d.fir_registration_details.investigating_officer],
    ["2. FIR Registration Details", "Duty Officer / Recorded By", d.fir_registration_details.duty_officer_or_recorded_by],
    ["3. Complainant Information", "Name", d.complainant_information.name],
    ["3. Complainant Information", "Parent / Spouse Name", d.complainant_information.parent_or_spouse_name],
    ["3. Complainant Information", "DOB / Age", d.complainant_information.dob_or_age],
    ["3. Complainant Information", "Nationality", d.complainant_information.nationality],
    ["3. Complainant Information", "Occupation", d.complainant_information.occupation],
    ["3. Complainant Information", "Address", d.complainant_information.address],
    ["3. Complainant Information", "Phone / Email", d.complainant_information.phone_or_email],
    ["3. Complainant Information", "Passport / ID Details", d.complainant_information.passport_or_id_details],
    ["4. Incident Details", "Occurrence Date From", d.incident_details.occurrence_date_from],
    ["4. Incident Details", "Occurrence Date To", d.incident_details.occurrence_date_to],
    ["4. Incident Details", "Occurrence Day", d.incident_details.occurrence_day],
    ["4. Incident Details", "Occurrence Time From", d.incident_details.occurrence_time_from],
    ["4. Incident Details", "Occurrence Time To", d.incident_details.occurrence_time_to],
    ["4. Incident Details", "Information Received", d.incident_details.information_received_date_time],
    ["4. Incident Details", "Reason for Delay", d.incident_details.reason_for_delay],
    ["4. Incident Details", "Place of Occurrence", d.incident_details.place_of_occurrence],
    ["4. Incident Details", "Distance & Direction from PS", d.incident_details.distance_and_direction_from_ps],
    ["4. Incident Details", "Outside PS Limit Details", d.incident_details.outside_ps_limit_details],
    ["5. Alleged Offence", "Offence Summary", d.alleged_offence.offence_summary],
    ["5. Alleged Offence", "Accused Details", d.alleged_offence.accused_details.map((a) => `${a.name} (${a.role_or_status})`).join(" | ")],
    ["5. Alleged Offence", "Victim / Deceased Details", d.alleged_offence.victim_or_deceased_details],
    ["5. Alleged Offence", "Properties Stolen / Involved", d.alleged_offence.properties_stolen_or_involved],
    ["5. Alleged Offence", "Inquest / UD Case No.", d.alleged_offence.inquest_or_ud_case_no],
    ["6. Applicable Legal Sections", "Raw Sections", d.applicable_legal_sections.raw_sections_text],
    ["6. Applicable Legal Sections", "Parsed Sections", d.applicable_legal_sections.sections_list.map((s) => `${s.act} Sec. ${s.section}`).join(" | ")],
    ["7. Statements & Other Records", "Statements Summary", d.statements_and_other_records.statements_summary],
    ["7. Statements & Other Records", "Arrest & Custody Details", d.statements_and_other_records.arrest_and_custody_details],
    ["7. Statements & Other Records", "Seized Exhibits / Evidence", (d.statements_and_other_records.seized_exhibits_and_evidence || []).join(" | ")],
    ["7. Statements & Other Records", "Action Taken", d.statements_and_other_records.action_taken],
    ["7. Statements & Other Records", "Dispatch & Other Records", d.statements_and_other_records.dispatch_and_other_records],
  ];
  return rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
}

function downloadBlob(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function renderKV(items) {
  return `<div class="kv-grid">${items
    .map(([label, val]) => {
      const isMuted = !val || val === "Not mentioned";
      return `
        <div class="kv-item">
          <div class="kv-label">${escapeHtml(label)}</div>
          <div class="kv-value ${isMuted ? "muted" : ""}">${escapeHtml(val || "Not mentioned")}</div>
        </div>
      `;
    })
    .join("")}</div>`;
}

function renderCase(record) {
  state.currentCase = record;
  const d = record.extracted;

  els.emptyState.classList.add("hidden");
  els.caseView.classList.remove("hidden");

  els.caseMethod.textContent = record.method;
  els.caseDocTypes.textContent = (d.document_types_detected || []).join(" • ");
  els.caseTitle.textContent = `${record.fileName} — FIR ${d.fir_registration_details?.fir_number || "N/A"}`;
  els.caseMeta.textContent = `PS: ${d.police_station?.police_station_name || "N/A"} (${d.police_station?.district || "N/A"}) • Extracted ${new Date(record.extractedAt).toLocaleString()}`;
  els.assetCount.textContent = (record.assets || []).length;

  els.sourceGallery.innerHTML = (record.assets || []).length
    ? record.assets
        .map((asset) => {
          const isPdf = asset.mimeType === "application/pdf";
          return `
            <div class="source-item">
              <div class="source-item-title">${escapeHtml(asset.fileName)}</div>
              ${
                isPdf
                  ? `<iframe src="${escapeHtml(asset.url)}"></iframe>`
                  : `<img src="${escapeHtml(asset.url)}" alt="${escapeHtml(asset.fileName)}" loading="lazy" />`
              }
            </div>
          `;
        })
        .join("")
    : `<div class="empty-mini">Source page previews are available for files uploaded in this browser session.</div>`;

  const accusedRows = (d.alleged_offence?.accused_details || [])
    .map(
      (a) => `
      <tr>
        <td><strong>${escapeHtml(a.name)}</strong></td>
        <td>${escapeHtml(a.parentage_or_relation)}</td>
        <td>${escapeHtml(a.age)}</td>
        <td>${escapeHtml(a.address)}</td>
        <td>${escapeHtml(a.role_or_status)}</td>
      </tr>`
    )
    .join("");

  const sectionRows = (d.applicable_legal_sections?.sections_list || [])
    .map(
      (s) => `
      <tr>
        <td><strong>${escapeHtml(s.act)}</strong></td>
        <td>${escapeHtml(s.section)}</td>
        <td>${escapeHtml(s.brief_context)}</td>
      </tr>`
    )
    .join("");

  const exhibits = (d.statements_and_other_records?.seized_exhibits_and_evidence || [])
    .map((ex) => `<li>${escapeHtml(ex)}</li>`)
    .join("");

  els.sectionsContainer.innerHTML = `
    <section class="section-card">
      <div class="section-card-header"><span class="section-num">1</span><h3>Police Station</h3></div>
      <div class="section-body">
        ${renderKV([
          ["Police Station Name", d.police_station?.police_station_name],
          ["District", d.police_station?.district],
          ["State / UT", d.police_station?.state_or_ut],
          ["Beat Number", d.police_station?.beat_number],
          ["Contact / Address", d.police_station?.contact_details],
        ])}
      </div>
    </section>

    <section class="section-card">
      <div class="section-card-header"><span class="section-num">2</span><h3>FIR Registration Details</h3></div>
      <div class="section-body">
        ${renderKV([
          ["FIR Number", d.fir_registration_details?.fir_number],
          ["Year", d.fir_registration_details?.year],
          ["FIR Date & Time", d.fir_registration_details?.fir_date_and_time],
          ["GD / DD Entry No.", d.fir_registration_details?.gd_or_dd_entry_number],
          ["GD Date & Time", d.fir_registration_details?.gd_date_and_time],
          ["Type of Information", d.fir_registration_details?.type_of_information],
          ["Investigating Officer", d.fir_registration_details?.investigating_officer],
          ["Duty Officer / Recorded By", d.fir_registration_details?.duty_officer_or_recorded_by],
        ])}
      </div>
    </section>

    <section class="section-card">
      <div class="section-card-header"><span class="section-num">3</span><h3>Complainant Information</h3></div>
      <div class="section-body">
        ${renderKV([
          ["Name", d.complainant_information?.name],
          ["Parent / Spouse Name", d.complainant_information?.parent_or_spouse_name],
          ["DOB / Age", d.complainant_information?.dob_or_age],
          ["Nationality", d.complainant_information?.nationality],
          ["Occupation", d.complainant_information?.occupation],
          ["Phone / Email", d.complainant_information?.phone_or_email],
          ["Address", d.complainant_information?.address],
          ["Passport / ID Details", d.complainant_information?.passport_or_id_details],
        ])}
      </div>
    </section>

    <section class="section-card">
      <div class="section-card-header"><span class="section-num">4</span><h3>Incident Details</h3></div>
      <div class="section-body">
        ${renderKV([
          ["Occurrence Date From", d.incident_details?.occurrence_date_from],
          ["Occurrence Date To", d.incident_details?.occurrence_date_to],
          ["Day", d.incident_details?.occurrence_day],
          ["Time From / To", `${d.incident_details?.occurrence_time_from || "N/A"} – ${d.incident_details?.occurrence_time_to || "N/A"}`],
          ["Info Received at PS", d.incident_details?.information_received_date_time],
          ["Reason for Delay", d.incident_details?.reason_for_delay],
          ["Place of Occurrence", d.incident_details?.place_of_occurrence],
          ["Distance & Direction", d.incident_details?.distance_and_direction_from_ps],
          ["Outside PS Limit", d.incident_details?.outside_ps_limit_details],
        ])}
      </div>
    </section>

    <section class="section-card full-width">
      <div class="section-card-header"><span class="section-num">5</span><h3>Alleged Offence</h3></div>
      <div class="section-body">
        <div class="sub-heading">Offence Narrative / Summary</div>
        <div class="narrative-box">${escapeHtml(d.alleged_offence?.offence_summary || "Not mentioned")}</div>

        <div class="sub-heading">Accused Details</div>
        ${
          accusedRows
            ? `<table class="data-table"><thead><tr><th>Name</th><th>Parentage / Relation</th><th>Age</th><th>Address</th><th>Status / Role</th></tr></thead><tbody>${accusedRows}</tbody></table>`
            : `<p class="kv-value muted">No accused particulars listed.</p>`
        }

        <div class="sub-heading">Victim, Property &amp; Inquest</div>
        ${renderKV([
          ["Victim / Deceased Details", d.alleged_offence?.victim_or_deceased_details],
          ["Properties Stolen / Involved", d.alleged_offence?.properties_stolen_or_involved],
          ["Inquest / U.D. Case No.", d.alleged_offence?.inquest_or_ud_case_no],
        ])}
      </div>
    </section>

    <section class="section-card full-width">
      <div class="section-card-header"><span class="section-num">6</span><h3>Applicable Legal Sections</h3></div>
      <div class="section-body">
        ${renderKV([["Raw Acts & Sections", d.applicable_legal_sections?.raw_sections_text]])}
        ${
          sectionRows
            ? `<div class="sub-heading">Parsed Legal Sections</div>
               <table class="data-table"><thead><tr><th>Act</th><th>Section(s)</th><th>Context</th></tr></thead><tbody>${sectionRows}</tbody></table>`
            : ""
        }
      </div>
    </section>

    <section class="section-card full-width">
      <div class="section-card-header"><span class="section-num">7</span><h3>Statements &amp; Other Record Information</h3></div>
      <div class="section-body">
        ${renderKV([
          ["Statements Summary", d.statements_and_other_records?.statements_summary],
          ["Arrest & Custody Details", d.statements_and_other_records?.arrest_and_custody_details],
          ["Action Taken", d.statements_and_other_records?.action_taken],
          ["Dispatch & Other Records", d.statements_and_other_records?.dispatch_and_other_records],
        ])}
        <div class="sub-heading">Seized Exhibits &amp; Evidence</div>
        ${exhibits ? `<ul class="tag-list">${exhibits}</ul>` : `<p class="kv-value muted">None listed.</p>`}
      </div>
    </section>
  `;

  renderCasesList();
}

function renderDriveList() {
  const q = els.driveSearch.value.trim().toLowerCase();
  const filtered = state.driveFiles.filter((f) => f.name.toLowerCase().includes(q));
  els.driveCount.textContent = state.driveFiles.length;

  if (filtered.length === 0) {
    els.driveList.innerHTML = `<div class="empty-mini">No matching Drive files.</div>`;
    return;
  }

  els.driveList.innerHTML = filtered
    .map((f) => {
      const existing = state.cases.find((c) => c.driveFileId === f.id || c.fileName === f.name);
      const isPdf = f.mimeType === "application/pdf" || f.name.toLowerCase().endsWith(".pdf");
      return `
        <div class="file-item ${state.currentCase?.driveFileId === f.id ? "active" : ""}">
          <div class="file-info">
            <div class="file-name" title="${escapeHtml(f.name)}">${escapeHtml(f.name)}</div>
            <div class="file-sub">
              <span>${isPdf ? "PDF" : "ZIP"}</span>
              <span>•</span>
              <span>${formatBytes(f.size)}</span>
              ${existing ? `<span>• <strong style="color:var(--success)">Extracted</strong></span>` : ""}
            </div>
          </div>
          ${
            existing
              ? `<button class="btn btn-secondary btn-sm" data-view-case="${existing.id}">View</button>`
              : state.staticMode
              ? `<a class="btn btn-secondary btn-sm" style="text-decoration:none" href="https://drive.google.com/file/d/${encodeURIComponent(f.id)}/view" target="_blank" rel="noopener">Open</a>`
              : `<button class="btn btn-primary btn-sm" data-extract-drive="${f.id}" data-file-name="${escapeHtml(f.name)}">Extract</button>`
          }
        </div>
      `;
    })
    .join("");
}

function renderCasesList() {
  const q = els.casesSearch.value.trim().toLowerCase();
  const filtered = state.cases.filter((c) => {
    const hay = JSON.stringify({
      fileName: c.fileName,
      fir: c.extracted?.fir_registration_details?.fir_number,
      ps: c.extracted?.police_station?.police_station_name,
      complainant: c.extracted?.complainant_information?.name,
      sections: c.extracted?.applicable_legal_sections?.raw_sections_text,
    }).toLowerCase();
    return hay.includes(q);
  });

  els.casesCount.textContent = state.cases.length;
  if (filtered.length === 0) {
    els.casesList.innerHTML = `<div class="empty-mini">No saved cases match.</div>`;
    return;
  }

  els.casesList.innerHTML = filtered
    .map(
      (c) => `
      <div class="file-item ${state.currentCase?.id === c.id ? "active" : ""}">
        <div class="file-info" style="cursor:pointer" data-view-case="${c.id}">
          <div class="file-name">${escapeHtml(c.fileName)}</div>
          <div class="file-sub">
            <span>FIR ${escapeHtml(c.extracted?.fir_registration_details?.fir_number || "N/A")}</span>
            <span>•</span>
            <span>${escapeHtml(c.extracted?.police_station?.police_station_name || "N/A")}</span>
          </div>
        </div>
        <button class="btn btn-secondary btn-sm" data-delete-case="${c.id}" title="Delete case">×</button>
      </div>
    `
    )
    .join("");
}

async function fetchHealth() {
  els.folderInput.value = DEFAULT_FOLDER_ID;
  try {
    const res = await fetch("/api/health");
    if (!res.ok) throw new Error("Not server mode");
    const data = await res.json();
    state.staticMode = false;
    els.folderInput.value = data.defaultFolderId;

    if (data.hasGeminiKey || state.apiKeyOverride) {
      els.geminiStatus.textContent = "Gemini AI Ready";
      els.geminiStatus.className = "pill pill-success";
    } else {
      els.geminiStatus.textContent = "Offline PDF Mode";
      els.geminiStatus.className = "pill pill-warn";
    }

    els.driveStatus.textContent = data.gdriveAvailable ? "Drive Connected" : "Drive CLI Missing";
    els.driveStatus.className = data.gdriveAvailable ? "pill pill-success" : "pill pill-warn";
  } catch {
    state.staticMode = true;
    if (state.apiKeyOverride) {
      els.geminiStatus.textContent = "Browser Gemini Ready";
      els.geminiStatus.className = "pill pill-success";
    } else {
      els.geminiStatus.textContent = "Set Gemini API Key";
      els.geminiStatus.className = "pill pill-warn";
    }
    els.driveStatus.textContent = "Static Drive Index";
    els.driveStatus.className = "pill pill-info";
  }
}

async function loadCases() {
  if (!state.staticMode) {
    const res = await fetch("/api/cases");
    state.cases = await res.json();
  } else {
    const stored = localStorage.getItem(STORAGE_CASES_KEY);
    if (stored) {
      state.cases = JSON.parse(stored);
    } else {
      try {
        const res = await fetch("sample-cases.json");
        state.cases = res.ok ? await res.json() : [];
        saveStaticCases();
      } catch {
        state.cases = [];
      }
    }
  }
  renderCasesList();
  renderDriveList();
  if (!state.currentCase && state.cases.length > 0) {
    renderCase(state.cases[0]);
  }
}

async function loadDriveFiles(refresh = false) {
  if (!state.staticMode) {
    const folderId = els.folderInput.value.trim();
    const res = await fetch(`/api/drive/files?folderId=${encodeURIComponent(folderId)}&refresh=${refresh}`);
    const data = await res.json();
    if (!res.ok) {
      els.driveList.innerHTML = `<div class="empty-mini">${escapeHtml(data.error || "Drive load failed")}</div>`;
      return;
    }
    state.driveFiles = data.files || [];
  } else {
    try {
      const res = await fetch("drive-files.json");
      state.driveFiles = res.ok ? await res.json() : [];
    } catch {
      state.driveFiles = [];
    }
  }
  renderDriveList();
}

async function extractDriveFile(fileId, fileName) {
  setLoading(true, `Downloading & extracting "${fileName}" into 7 sections...`);
  try {
    const res = await fetch("/api/drive/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileId, fileName, apiKey: state.apiKeyOverride || undefined }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.details || data.error || "Extraction failed");
    await loadCases();
    renderCase(data);
  } catch (err) {
    alert(`Extraction error: ${err.message}`);
  } finally {
    setLoading(false);
  }
}

async function uploadAndExtract(file) {
  setLoading(true, `Extracting "${file.name}" into 7 sections...`);
  try {
    if (state.staticMode) {
      const record = await extractInBrowser(file);
      renderCasesList();
      renderDriveList();
      renderCase(record);
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    if (state.apiKeyOverride) formData.append("apiKey", state.apiKeyOverride);

    const res = await fetch("/api/upload/extract", { method: "POST", body: formData });
    const data = await res.json();
    if (!res.ok) throw new Error(data.details || data.error || "Upload failed");
    await loadCases();
    renderCase(data);
  } catch (err) {
    alert(`Extraction error: ${err.message}`);
  } finally {
    setLoading(false);
  }
}

// Event bindings
document.querySelectorAll(".tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`${btn.dataset.tab}Tab`).classList.add("active");
  });
});

els.dropzone.addEventListener("click", () => els.fileInput.click());
els.fileInput.addEventListener("change", (e) => {
  if (e.target.files[0]) uploadAndExtract(e.target.files[0]);
  e.target.value = "";
});

els.dropzone.addEventListener("dragover", (e) => {
  e.preventDefault();
  els.dropzone.classList.add("dragover");
});
els.dropzone.addEventListener("dragleave", () => els.dropzone.classList.remove("dragover"));
els.dropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  els.dropzone.classList.remove("dragover");
  if (e.dataTransfer.files[0]) uploadAndExtract(e.dataTransfer.files[0]);
});

els.loadDriveBtn.addEventListener("click", () => loadDriveFiles(true));
els.driveSearch.addEventListener("input", renderDriveList);
els.casesSearch.addEventListener("input", renderCasesList);

document.body.addEventListener("click", async (e) => {
  const extractBtn = e.target.closest("[data-extract-drive]");
  if (extractBtn) {
    extractDriveFile(extractBtn.dataset.extractDrive, extractBtn.dataset.fileName);
    return;
  }

  const viewBtn = e.target.closest("[data-view-case]");
  if (viewBtn) {
    const found = state.cases.find((c) => c.id === viewBtn.dataset.viewCase);
    if (found) renderCase(found);
    return;
  }

  const delBtn = e.target.closest("[data-delete-case]");
  if (delBtn) {
    const id = delBtn.dataset.deleteCase;
    if (!state.staticMode) {
      await fetch(`/api/cases/${id}`, { method: "DELETE" });
    } else {
      state.cases = state.cases.filter((c) => c.id !== id);
      saveStaticCases();
    }
    if (state.currentCase?.id === id) {
      state.currentCase = null;
      els.caseView.classList.add("hidden");
      els.emptyState.classList.remove("hidden");
    }
    await loadCases();
    return;
  }

  const expBtn = e.target.closest("[data-export]");
  if (expBtn && state.currentCase) {
    const fmt = expBtn.dataset.export;
    if (!state.staticMode) {
      window.location.href = `/api/cases/${state.currentCase.id}/export?format=${fmt}`;
      return;
    }
    const baseName = state.currentCase.fileName.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_");
    if (fmt === "markdown") {
      downloadBlob(buildMarkdown(state.currentCase), `${baseName}_FIR_7sections.md`, "text/markdown;charset=utf-8");
    } else if (fmt === "csv") {
      downloadBlob(buildCsv(state.currentCase), `${baseName}_FIR_7sections.csv`, "text/csv;charset=utf-8");
    } else {
      downloadBlob(JSON.stringify(state.currentCase.extracted, null, 2), `${baseName}_FIR_7sections.json`, "application/json;charset=utf-8");
    }
  }
});

els.toggleSourceBtn.addEventListener("click", () => els.sourceDrawer.classList.toggle("hidden"));
els.closeSourceBtn.addEventListener("click", () => els.sourceDrawer.classList.add("hidden"));
els.printBtn.addEventListener("click", () => window.print());

els.apiKeyBtn.addEventListener("click", () => {
  els.apiKeyInput.value = state.apiKeyOverride;
  els.apiKeyModal.classList.remove("hidden");
});
els.cancelApiKeyBtn.addEventListener("click", () => els.apiKeyModal.classList.add("hidden"));
els.saveApiKeyBtn.addEventListener("click", () => {
  state.apiKeyOverride = els.apiKeyInput.value.trim();
  if (state.apiKeyOverride) {
    localStorage.setItem(STORAGE_API_KEY, state.apiKeyOverride);
  } else {
    localStorage.removeItem(STORAGE_API_KEY);
  }
  els.apiKeyModal.classList.add("hidden");
  fetchHealth();
});

// Init
await fetchHealth();
await loadCases();
await loadDriveFiles(false);
