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

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ detail: "Select an Excel workbook." }, { status: 400 });
    if (!/\.xlsx$/i.test(file.name)) return NextResponse.json({ detail: "Upload an Excel workbook in .xlsx format." }, { status: 400 });
    if (file.size > 10 * 1024 * 1024) return NextResponse.json({ detail: "File size must not exceed 10 MB." }, { status: 413 });

    const workbook = new ExcelJS.Workbook();
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    // Match the exact input type declared by this installed ExcelJS version.
    type ExcelJSInput = Parameters<typeof workbook.xlsx.load>[0];
    await workbook.xlsx.load(fileBuffer as unknown as ExcelJSInput);
    const sheet = workbook.worksheets[0];
    if (!sheet) return NextResponse.json({ detail: "The workbook does not contain a worksheet." }, { status: 422 });

    let headerRow = 0;
    for (let row = 1; row <= Math.min(sheet.rowCount, 15); row++) {
      const values = sheet.getRow(row).values as ExcelJS.CellValue[];
      if (values.slice(1).some(value => cellText(value) !== "")) { headerRow = row; break; }
    }
    if (!headerRow) return NextResponse.json({ detail: "No populated header row was found." }, { status: 422 });

    const headers = (sheet.getRow(headerRow).values as ExcelJS.CellValue[]).slice(1).map(cellText);
    const normalized = headers.map(value => value.toLowerCase());
    const parameterIndex = normalized.findIndex(value => value.includes("regulatory parameter") || value.includes("parameter"));
    const limitIndex = normalized.findIndex(value => value.includes("limit") || value.includes("provision") || value.includes("threshold"));
    const actualIndex = normalized.findIndex(value => value.includes("actual") || value.includes("reported value") || value.includes("monthly value"));
    if (parameterIndex < 0) return NextResponse.json({ detail: "Could not identify the Regulatory Parameters column. Please retain the source template headings." }, { status: 422 });

    const rows: { parameter: string; limit: string; actual: string; asAt: string }[] = [];
    for (let row = headerRow + 1; row <= sheet.rowCount; row++) {
      const values = (sheet.getRow(row).values as ExcelJS.CellValue[]).slice(1);
      const parameter = cellText(values[parameterIndex]);
      if (!parameter) continue;
      rows.push({
        parameter,
        limit: limitIndex >= 0 ? cellText(values[limitIndex]) : "",
        actual: actualIndex >= 0 ? cellText(values[actualIndex]) : "",
        asAt: cellText(values.find((_, index) => normalized[index]?.includes("as at")) ?? "")
      });
    }
    if (!rows.length) return NextResponse.json({ detail: "No regulatory parameter records were found below the header row." }, { status: 422 });

    const missingLimits = rows.filter(row => !row.limit).length;
    const actualValuesPresent = actualIndex >= 0 && rows.some(row => row.actual !== "");
    return NextResponse.json({
      file_name: file.name,
      sheet_name: sheet.name,
      header_row: headerRow,
      total_rows: rows.length,
      missing_limits: missingLimits,
      has_actual_values: actualValuesPresent,
      status: actualValuesPresent && missingLimits === 0 ? "READY_FOR_ORMD_REVIEW" : "REFERENCE_OR_INCOMPLETE",
      headers,
      rows
    });
  } catch (error) {
    return NextResponse.json({ detail: error instanceof Error ? error.message : "Unable to read this Excel workbook." }, { status: 422 });
  }
}
