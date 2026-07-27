import * as xlsx from "xlsx";
import { db } from "../db";

export interface ValidatedRow {
  pmid: string | null;
  title: string;
  authors: string | null;
  citation: string | null;
  firstAuthor: string | null;
  journal: string | null;
  publicationYear: number | null;
  createDate: Date | null;
  pmcid: string | null;
  nihmsId: string | null;
  doi: string | null;
}

export interface InvalidRow {
  row: any;
  errors: string[];
}

export interface DuplicateRow {
  row: any;
  reason: string;
}

export interface ImportPreviewReport {
  valid: ValidatedRow[];
  invalid: InvalidRow[];
  duplicate: DuplicateRow[];
}

function parseYear(val: any): number | null {
  if (!val) return null;
  const parsed = parseInt(String(val), 10);
  if (isNaN(parsed) || parsed < 1800 || parsed > 2100) return null;
  return parsed;
}

function parseDate(val: any): Date | null {
  if (!val) return null;
  const date = new Date(val);
  if (isNaN(date.getTime())) return null;
  return date;
}

export function validateImportRows(
  rows: any[],
  existingKeys: Set<string>
): ImportPreviewReport {
  const seenInFile = new Set<string>();
  const report: ImportPreviewReport = { valid: [], invalid: [], duplicate: [] };

  for (const row of rows) {
    const errors: string[] = [];

    const title = row["Title"] || row["title"];
    const doi = row["DOI"] || row["doi"];
    const pmid = row["PMID"] || row["pmid"] || row["PMID "]; // Handle trailing spaces
    const yearRaw = row["Publication Year"] || row["publication year"];

    if (!title) {
      errors.push("Missing title");
    }

    if (!doi && !pmid) {
      errors.push("Missing both DOI and PMID");
    }

    if (yearRaw && parseYear(yearRaw) === null) {
      errors.push("Invalid publication year");
    }

    const key = doi ? String(doi) : (pmid ? String(pmid) : "");

    if (errors.length > 0) {
      report.invalid.push({ row, errors });
    } else if (existingKeys.has(key) || seenInFile.has(key)) {
      report.duplicate.push({ row, reason: "Already in project or duplicate in file" });
    } else {
      if (key) seenInFile.add(key);

      report.valid.push({
        pmid: pmid ? String(pmid) : null,
        title: String(title),
        authors: row["Authors"] ? String(row["Authors"]) : null,
        citation: row["Citation"] ? String(row["Citation"]) : null,
        firstAuthor: row["First Author"] ? String(row["First Author"]) : null,
        journal: row["Journal/Book"] ? String(row["Journal/Book"]) : null,
        publicationYear: parseYear(yearRaw),
        createDate: parseDate(row["Create Date"]),
        pmcid: row["PMCID"] ? String(row["PMCID"]) : null,
        nihmsId: row["NIHMS ID"] ? String(row["NIHMS ID"]) : null,
        doi: doi ? String(doi) : null,
      });
    }
  }

  return report;
}

export async function parseAndValidateImport(
  fileBuffer: Buffer,
  projectId: string
): Promise<ImportPreviewReport> {
  const workbook = xlsx.read(fileBuffer, { type: "buffer" });
  const sheetName = workbook.SheetNames.includes("PubMed Export")
    ? "PubMed Export"
    : workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = xlsx.utils.sheet_to_json(sheet) as any[];

  // Fetch existing DOIs and PMIDs for the project for deduplication
  const existingArticles = await db.article.findMany({
    where: { projectId },
    select: { doi: true, pmid: true },
  });

  const existingKeys = new Set(
    existingArticles.flatMap((a) => [a.doi, a.pmid].filter(Boolean)) as string[]
  );

  return validateImportRows(rows, existingKeys);
}
