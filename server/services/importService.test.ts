import { describe, it, expect } from "vitest";
import { validateImportRows } from "./importService";

describe("validateImportRows", () => {
  it("should classify rows correctly into valid, invalid, and duplicate", () => {
    const existingKeys = new Set(["doi-existing"]);
    const rawRows = [
      {
        Title: "Valid Article",
        DOI: "doi-1",
        "Publication Year": 2020,
      },
      {
        // Missing title
        DOI: "doi-2",
        "Publication Year": 2021,
      },
      {
        // Missing both DOI and PMID
        Title: "Missing ID Article",
        "Publication Year": 2021,
      },
      {
        // Duplicate in DB
        Title: "Already Exists",
        DOI: "doi-existing",
      },
      {
        // Duplicate in file (first appearance)
        Title: "Duplicate In File",
        PMID: "12345",
      },
      {
        // Duplicate in file (second appearance)
        Title: "Duplicate In File Copy",
        PMID: "12345",
      },
    ];

    const report = validateImportRows(rawRows, existingKeys);

    // 1 Valid (doi-1), 1 Valid but first of dupe (12345) => Total 2 valid
    expect(report.valid.length).toBe(2);
    expect(report.valid[0].title).toBe("Valid Article");
    expect(report.valid[0].doi).toBe("doi-1");

    // 2 Invalid (missing title, missing ID)
    expect(report.invalid.length).toBe(2);
    expect(report.invalid[0].errors).toContain("Missing title");
    expect(report.invalid[1].errors).toContain("Missing both DOI and PMID");

    // 2 Duplicates (doi-existing, 12345)
    expect(report.duplicate.length).toBe(2);
    expect(report.duplicate[0].row.Title).toBe("Already Exists");
    expect(report.duplicate[1].row.Title).toBe("Duplicate In File Copy");
  });
});
