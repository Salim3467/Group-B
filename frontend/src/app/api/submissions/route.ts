import { NextRequest, NextResponse } from "next/server";
import { listCentralSubmissions, saveCentralSubmission } from "@/lib/central-submissions";
import ExcelJS from "exceljs";
import { parse as parseCsv } from "csv-parse/sync";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_DEPARTMENTS = ["IT", "HR", "Digital Banking", "Finance & Planning"];

export async function GET(request: NextRequest) {
  try {
    const submissions = await listCentralSubmissions();
    const department = request.nextUrl.searchParams.get("department");
    const visible = department && ALLOWED_DEPARTMENTS.includes(department)
      ? submissions.filter(item => item.department === department)
      : submissions;
    return NextResponse.json({ submissions: visible });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load central submissions." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  try {
    let department = "";
    let submittedBy = "Department Portal";
    let period = "";
    let notes = "";
    let rows: unknown[] = [];
    let uploadName = "";
    let uploadRows: string[][] = [];
    let submissionType = "KRI DATA";
    let summary: Record<string, unknown> = {};

    if (request.headers.get("content-type")?.includes("multipart/form-data")) {
      const form = await request.formData();
      department = String(form.get("department") ?? "").trim();
      period = String(form.get("period") ?? "").trim();
      notes = String(form.get("notes") ?? "").trim();
      rows = JSON.parse(String(form.get("rows") ?? "[]"));
      const file = form.get("file");
      if (file instanceof File && file.size > 0) {
        if (file.size > 3 * 1024 * 1024) return NextResponse.json({ error: "Please keep uploads below 3 MB for this demo." }, { status: 413 });
        uploadName = file.name;
        const buffer = Buffer.from(await file.arrayBuffer());
        if (file.name.toLowerCase().endsWith(".xlsx")) {
          const workbook = new ExcelJS.Workbook();
          await workbook.xlsx.load(buffer as any);
          const sheet = workbook.worksheets[0];
          if (!sheet) throw new Error("The workbook has no worksheet.");
          sheet.eachRow({ includeEmpty: false }, row => {
            const values: string[] = [];
            row.eachCell({ includeEmpty: true }, (cell, index) => {
              const value = cell.value;
              values[index - 1] = value == null ? "" : typeof value === "object" && "text" in value ? String(value.text ?? "") : String(value);
            });
            uploadRows.push(values);
          });
        } else if (file.name.toLowerCase().endsWith(".csv")) {
          uploadRows = (parseCsv(buffer, { bom: true, skip_empty_lines: true, relax_column_count: true }) as unknown[][]).map(row => row.map(cell => String(cell ?? "")));
        } else {
          throw new Error("Upload an .xlsx or .csv file.");
        }
      }
    } else {
      const body = await request.json();
      department = String(body.department ?? "").trim();
      period = String(body.period ?? "").trim();
      notes = String(body.notes ?? "").trim();
      submissionType = String(body.submissionType ?? "KRI DATA");
      uploadName = String(body.fileName ?? "");
      summary = body.data && typeof body.data === "object" ? body.data : {};
      rows = Array.isArray(body.rows) ? body.rows : [];
    }

    if (!ALLOWED_DEPARTMENTS.includes(department)) return NextResponse.json({ error: "Select a valid department portal." }, { status: 400 });
    if (!period) return NextResponse.json({ error: "Reporting period is required." }, { status: 400 });
    if (!rows.length && !uploadRows.length && !Object.keys(summary).length) return NextResponse.json({ error: "Enter data or attach a workbook before submitting." }, { status: 400 });

    const submission = {
      id: `SUB-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      department,
      submittedBy,
      period,
      submissionType,
      notes,
      rows,
      uploadName,
      uploadRows,
      summary,
      status: "SUBMITTED",
      submittedAt: new Date().toISOString(),
    };
    await saveCentralSubmission(submission);
    return NextResponse.json({ ok: true, submission });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to save submission." }, { status: 400 });
  }
}
