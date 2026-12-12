const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { execFileSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const courseRoot = path.join(root, "data", "courses");

function sourceManifest(code, guide, pdfInfoCache) {
  const { fileName, pdfPages, sections } = guide.source;
  if (path.basename(fileName) !== fileName || !/\.pdf$/i.test(fileName)) {
    throw new Error("Expected a local PDF filename");
  }
  const file = path.join(root, "course_catalog_data", code.toUpperCase(), "handout", fileName);
  if (!pdfInfoCache.has(file)) {
    const sha256 = createHash("sha256").update(fs.readFileSync(file)).digest("hex");
    const info = execFileSync("pdfinfo", [file], { encoding: "utf8", timeout: 10000 });
    const totalPages = Number(info.match(/^Pages:\s+(\d+)/m)?.[1]);
    if (!totalPages) throw new Error("Could not determine page count");
    pdfInfoCache.set(file, { sha256, totalPages });
  }
  const { sha256, totalPages } = pdfInfoCache.get(file);
  if (!Array.isArray(pdfPages) || !pdfPages.length ||
      !pdfPages.every((page) => Number.isInteger(page) && page > 0 && page <= totalPages)) {
    throw new Error(`Cited pages must fall within 1–${totalPages}`);
  }
  const noText = [...new Set(pdfPages)].filter((page) => {
    const output = execFileSync("pdftotext", ["-f", String(page), "-l", String(page), file, "-"],
      { encoding: "utf8", timeout: 10000 });
    return !/[\p{L}\p{N}]/u.test(output);
  });
  if (noText.length) throw new Error(`No extractable text on page(s) ${noText.join(", ")}. Inspect the scans.`);
  return { course: code.toUpperCase(), lesson: guide.topicId, file: path.relative(root, file), pdfPages, sections, sha256 };
}

function main() {
  const requested = process.argv.slice(2).map((code) => code.toLowerCase());
  const available = fs.readdirSync(courseRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  const courses = requested.length ? [...new Set(requested)] : available;
  const unknown = courses.filter((code) => !available.includes(code));
  if (unknown.length) throw new Error(`Unknown course(s): ${unknown.join(", ")}`);

  const records = [];
  const errors = [];
  const pdfInfoCache = new Map();
  for (const code of courses) {
    const { phases } = JSON.parse(fs.readFileSync(path.join(courseRoot, code, "modules.json"), "utf8"));
    const guides = phases.flatMap((phase) => phase.sections).map((section) => section.learningGuide).filter(Boolean);
    if (!guides.length && requested.includes(code)) {
      errors.push({ course: code.toUpperCase(), error: "No reader lesson has been added yet" });
    }
    for (const guide of guides) {
      try {
        records.push(sourceManifest(code, guide, pdfInfoCache));
      } catch (error) {
        errors.push({ course: code.toUpperCase(), lesson: guide.topicId, error: error.message });
      }
    }
  }
  console.log(JSON.stringify({ records, errors }, null, 2));
  if (!records.length || errors.length) process.exitCode = 1;
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
