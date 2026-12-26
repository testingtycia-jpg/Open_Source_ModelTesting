import express from "express";
import multer from "multer";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { extractFirCase } from "./src/extractor.mjs";
import { toCsv, toMarkdown } from "./src/schema.mjs";

const execFileAsync = promisify(execFile);

const app = express();
const PORT = process.env.PORT || 3000;
const ROOT_DIR = process.cwd();
const DATA_DIR = path.join(ROOT_DIR, "data");
const CASES_DIR = path.join(DATA_DIR, "cases");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const TMP_DIR = path.join(DATA_DIR, "tmp");
const DEFAULT_DRIVE_FOLDER_ID = "1GJhpRsydkT-8sJUxJqillKzNIQb45IK1";

fs.mkdirSync(CASES_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(TMP_DIR, { recursive: true });

app.use(express.json({ limit: "10mb" }));
app.use(express.static(path.join(ROOT_DIR, "public")));
app.use("/previews", express.static(UPLOADS_DIR));

const upload = multer({
  dest: TMP_DIR,
  limits: { fileSize: 250 * 1024 * 1024 },
});

function saveCaseRecord(record) {
  const casePath = path.join(CASES_DIR, `${record.id}.json`);
  fs.writeFileSync(casePath, JSON.stringify(record, null, 2), "utf8");
}

function loadAllCases() {
  const files = fs.readdirSync(CASES_DIR).filter((f) => f.endsWith(".json"));
  return files
    .map((f) => {
      try {
        return JSON.parse(fs.readFileSync(path.join(CASES_DIR, f), "utf8"));
      } catch {
        return null;
      }
    })
    .filter(Boolean)
    .sort((a, b) => new Date(b.extractedAt) - new Date(a.extractedAt));
}

function parseFolderId(input) {
  if (!input) return DEFAULT_DRIVE_FOLDER_ID;
  const match = input.match(/folders\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : input.trim();
}

app.get("/api/health", async (_req, res) => {
  let gdriveAvailable = false;
  try {
    await execFileAsync("gdrive", ["--version"], { timeout: 3000 });
    gdriveAvailable = true;
  } catch {
    gdriveAvailable = false;
  }
  res.json({
    ok: true,
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    gdriveAvailable,
    defaultFolderId: DEFAULT_DRIVE_FOLDER_ID,
  });
});

app.get("/api/drive/files", async (req, res) => {
  const folderId = parseFolderId(req.query.folderId);
  const cachePath = path.join(ROOT_DIR, "drive_files.json");

  if (folderId === DEFAULT_DRIVE_FOLDER_ID && fs.existsSync(cachePath) && req.query.refresh !== "true") {
    try {
      const cached = JSON.parse(fs.readFileSync(cachePath, "utf8").replace(/^\uFEFF/, ""));
      return res.json({ folderId, source: "cache", files: cached });
    } catch {
      // fall through to live query
    }
  }

  try {
    const { stdout } = await execFileAsync(
      "gdrive",
      ["readonly", "ls", folderId, "--max", "100", "--json"],
      { timeout: 20000, maxBuffer: 10 * 1024 * 1024 }
    );
    const files = JSON.parse(stdout);
    if (folderId === DEFAULT_DRIVE_FOLDER_ID) {
      fs.writeFileSync(cachePath, JSON.stringify(files, null, 2), "utf8");
    }
    res.json({ folderId, source: "live", files });
  } catch (err) {
    res.status(502).json({
      error: "Failed to list Google Drive folder",
      details: err.stderr || err.message,
    });
  }
});

async function downloadDriveFile(fileId, destPath) {
  try {
    await execFileAsync("gdrive", ["readonly", "download", fileId, "--out", destPath], {
      timeout: 120000,
    });
    return;
  } catch (cliErr) {
    // Fallback to direct Google Drive download URL for shared/public files
    const url = `https://drive.usercontent.google.com/download?id=${encodeURIComponent(fileId)}&export=download&confirm=t`;
    const resp = await fetch(url, { redirect: "follow" });
    if (!resp.ok) {
      throw new Error(cliErr.stderr || cliErr.message || `HTTP ${resp.status}`);
    }
    const contentType = resp.headers.get("content-type") || "";
    if (contentType.includes("text/html")) {
      throw new Error(
        `Drive file requires authentication (run 'gdrive auth login' or upload the file directly). CLI error: ${cliErr.stderr || cliErr.message}`
      );
    }
    const buf = Buffer.from(await resp.arrayBuffer());
    fs.writeFileSync(destPath, buf);
  }
}

app.post("/api/drive/extract", async (req, res) => {
  const { fileId, fileName, apiKey } = req.body || {};
  if (!fileId) {
    return res.status(400).json({ error: "fileId is required" });
  }

  const safeName = (fileName || `${fileId}.pdf`).replace(/[<>:"/\\|?*]/g, "_");
  const tmpFile = path.join(TMP_DIR, `${Date.now()}_${safeName}`);

  try {
    await downloadDriveFile(fileId, tmpFile);

    const caseId = crypto.randomUUID().slice(0, 8);
    const caseAssetDir = path.join(UPLOADS_DIR, caseId);
    const record = await extractFirCase({
      inputFilePath: tmpFile,
      originalName: fileName || safeName,
      caseId,
      caseAssetDir,
      apiKeyOverride: apiKey,
    });
    record.driveFileId = fileId;
    saveCaseRecord(record);
    res.json(record);
  } catch (err) {
    res.status(500).json({
      error: "Drive extraction failed",
      details: err.stderr || err.message,
    });
  } finally {
    if (fs.existsSync(tmpFile)) {
      fs.unlinkSync(tmpFile);
    }
  }
});

app.post("/api/upload/extract", upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const tmpFile = req.file.path;
  const originalName = req.file.originalname;
  const apiKey = req.body?.apiKey;

  try {
    const caseId = crypto.randomUUID().slice(0, 8);
    const caseAssetDir = path.join(UPLOADS_DIR, caseId);
    const record = await extractFirCase({
      inputFilePath: tmpFile,
      originalName,
      caseId,
      caseAssetDir,
      apiKeyOverride: apiKey,
    });
    saveCaseRecord(record);
    res.json(record);
  } catch (err) {
    res.status(500).json({
      error: "Extraction failed",
      details: err.message,
    });
  } finally {
    if (fs.existsSync(tmpFile)) {
      fs.unlinkSync(tmpFile);
    }
  }
});

app.get("/api/cases", (_req, res) => {
  res.json(loadAllCases());
});

app.get("/api/cases/:id", (req, res) => {
  const casePath = path.join(CASES_DIR, `${req.params.id}.json`);
  if (!fs.existsSync(casePath)) {
    return res.status(404).json({ error: "Case not found" });
  }
  res.json(JSON.parse(fs.readFileSync(casePath, "utf8")));
});

app.delete("/api/cases/:id", (req, res) => {
  const casePath = path.join(CASES_DIR, `${req.params.id}.json`);
  const assetDir = path.join(UPLOADS_DIR, req.params.id);
  if (fs.existsSync(casePath)) fs.unlinkSync(casePath);
  if (fs.existsSync(assetDir)) fs.rmSync(assetDir, { recursive: true, force: true });
  res.json({ ok: true });
});

app.get("/api/cases/:id/export", (req, res) => {
  const casePath = path.join(CASES_DIR, `${req.params.id}.json`);
  if (!fs.existsSync(casePath)) {
    return res.status(404).json({ error: "Case not found" });
  }
  const record = JSON.parse(fs.readFileSync(casePath, "utf8"));
  const format = (req.query.format || "json").toLowerCase();
  const baseName = path.parse(record.fileName).name.replace(/[^a-zA-Z0-9_-]/g, "_");

  if (format === "markdown" || format === "md") {
    res.setHeader("Content-Type", "text/markdown; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${baseName}_FIR_7sections.md"`);
    return res.send(toMarkdown(record));
  }
  if (format === "csv") {
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${baseName}_FIR_7sections.csv"`);
    return res.send(toCsv(record));
  }
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${baseName}_FIR_7sections.json"`);
  return res.send(JSON.stringify(record.extracted, null, 2));
});

app.listen(PORT, () => {
  console.log(`FIR Extractor Workbench running at http://localhost:${PORT}`);
});
