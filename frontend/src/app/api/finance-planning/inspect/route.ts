import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const cellText = (value: ExcelJS.CellValue) => {
  if (value === null || value === undefined) return "";
  if (typeof value === "object" && "text" in value) return String(value.text ?? "").trim();
  if (typeof value === "object" && "result" in value) return String(value.result ?? "").trim();
  return String(value).trim();
};
const numberValue = (value: string) => {
  const n = Number(value.replace(/,/g, "").replace(/%/g, "").trim());
  return value.trim() !== "" && Number.isFinite(n) ? n : null;
};
function assess(actualText: string, regulatoryText: string, toleranceText: string, direction: string) {
  const actual = numberValue(actualText), regulatory = numberValue(regulatoryText), tolerance = numberValue(toleranceText);
  const polarity = direction.trim().toUpperCase();
  if (actual === null || regulatory === null || tolerance === null || !["HIGHER","LOWER"].includes(polarity)) return "NOT ASSESSABLE";
  if (polarity === "HIGHER") {
    if (tolerance < regulatory) return "THRESHOLD CONFIGURATION ERROR";
    if (actual < regulatory) return "REGULATORY BREACH";
    if (actual < tolerance) return "INTERNAL TOLERANCE BREACH";
    return "WITHIN TOLERANCE";
  }
  if (tolerance > regulatory) return "THRESHOLD CONFIGURATION ERROR";
  if (actual > regulatory) return "REGULATORY BREACH";
  if (actual > tolerance) return "INTERNAL TOLERANCE BREACH";
  return "WITHIN TOLERANCE";
}

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ detail: "Select an Excel workbook." }, { status: 400 });
    if (!/\.xlsx$/i.test(file.name)) return NextResponse.json({ detail: "Upload an Excel workbook in .xlsx format." }, { status: 400 });
    if (file.size > 10 * 1024 * 1024) return NextResponse.json({ detail: "File size must not exceed 10 MB." }, { status: 413 });

    const workbook = new ExcelJS.Workbook();
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    await workbook.xlsx.load(fileBuffer as any);
    const sheet = workbook.worksheets[0];
    if (!sheet) return NextResponse.json({ detail: "The workbook does not contain a worksheet." }, { status: 422 });

    let headerRow = 0;
    for (let row = 1; row <= Math.min(sheet.rowCount, 15); row++) {
      const values = sheet.getRow(row).values as ExcelJS.CellValue[];
      if (values.slice(1).some(value => cellText(value) !== "")) { headerRow = row; break; }
    }
    if (!headerRow) return NextResponse.json({ detail: "No populated header row was found." }, { status: 422 });

    const headers = (sheet.getRow(headerRow).values as ExcelJS.CellValue[]).slice(1).map(cellText);
    const normalized = headers.map(value => value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim());
    const find = (terms: string[]) => normalized.findIndex(value => terms.some(term => value.includes(term)));
    const parameterIndex = find(["regulatory parameter", "parameter"]);
    const regulatoryIndex = find(["regulatory limit", "regulatory minimum", "regulatory maximum", "regulatory threshold", "regulatory provision", "regulatory requirement"]);
    const toleranceIndex = find(["internal tolerance", "tolerance threshold", "tolerance limit", "bank tolerance", "internal threshold"]);
    const actualIndex = find(["actual value", "monthly actual", "reported value", "actual"]);
    const directionIndex = find(["direction", "polarity", "higher lower"]);
    const asAtIndex = find(["as at", "as of"]);
    if (parameterIndex < 0) return NextResponse.json({ detail: "Could not identify the Regulatory Parameters column. Please retain the source template headings." }, { status: 422 });

    const rows: { parameter: string; regulatoryLimit: string; toleranceThreshold: string; actual: string; direction: string; asAt: string; assessment: string }[] = [];
    for (let row = headerRow + 1; row <= sheet.rowCount; row++) {
      const values = (sheet.getRow(row).values as ExcelJS.CellValue[]).slice(1);
      const parameter = cellText(values[parameterIndex]);
      if (!parameter) continue;
      const regulatoryLimit = regulatoryIndex >= 0 ? cellText(values[regulatoryIndex]) : "";
      const toleranceThreshold = toleranceIndex >= 0 ? cellText(values[toleranceIndex]) : "";
      const actual = actualIndex >= 0 ? cellText(values[actualIndex]) : "";
      const direction = directionIndex >= 0 ? cellText(values[directionIndex]).toUpperCase() : "";
      rows.push({ parameter, regulatoryLimit, toleranceThreshold, actual, direction, asAt: asAtIndex >= 0 ? cellText(values[asAtIndex]) : "", assessment: assess(actual, regulatoryLimit, toleranceThreshold, direction) });
    }
    if (!rows.length) return NextResponse.json({ detail: "No regulatory parameter records were found below the header row." }, { status: 422 });

    return NextResponse.json({
      file_name: file.name, sheet_name: sheet.name, header_row: headerRow, total_rows: rows.length,
      missing_regulatory_limits: rows.filter(row => !row.regulatoryLimit).length,
      missing_tolerance_thresholds: rows.filter(row => !row.toleranceThreshold).length,
      has_actual_values: rows.some(row => row.actual !== ""),
      assessed_rows: rows.filter(row => row.assessment !== "NOT ASSESSABLE").length,
      regulatory_breaches: rows.filter(row => row.assessment === "REGULATORY BREACH").length,
      tolerance_breaches: rows.filter(row => row.assessment === "INTERNAL TOLERANCE BREACH").length,
      status: rows.every(row => row.assessment !== "NOT ASSESSABLE" && row.assessment !== "THRESHOLD CONFIGURATION ERROR") ? "ASSESSED" : "INCOMPLETE",
      headers, rows
    });
  } catch (error) {
    return NextResponse.json({ detail: error instanceof Error ? error.message : "Unable to read this Excel workbook." }, { status: 422 });
  }
}
