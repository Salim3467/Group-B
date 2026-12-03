import { NextRequest, NextResponse } from "next/server";
import PDFDocument from "pdfkit";
import { listCentralSubmissions } from "@/lib/central-submissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ITRecord = {
  title?: string;
  component?: string;
  location?: string;
  totalHours?: string;
  actual?: string;
  remarks?: string;
  riskStatus?: string;
  requiresRca?: boolean;
};

function classify(row: ITRecord) {
  if (row.riskStatus) return row.riskStatus;
  const hours = Number(row.totalHours ?? row.actual);
  if (!Number.isFinite(hours) || hours < 0) return "NOT REPORTED";
  return hours * 60 < 60 ? "GREEN" : hours * 60 <= 120 ? "AMBER" : "RED";
}

export async function GET(request: NextRequest) {
  try {
    const department = request.nextUrl.searchParams.get("department") || "IT";
    const period = request.nextUrl.searchParams.get("period") || "";
    if (department !== "IT") {
      return NextResponse.json({ error: "This report is currently available for IT submissions only." }, { status: 400 });
    }

    const submissions = await listCentralSubmissions() as any[];
    const selected = submissions.filter((s) => s.department === "IT" && (!period || s.period === period));
    const records = selected.flatMap((s) => (Array.isArray(s.rows) ? s.rows : []).map((r: ITRecord) => ({
      ...r,
      period: s.period,
      submittedAt: s.submittedAt,
      submittedBy: s.submittedBy,
    })));

    if (!records.length) {
      return NextResponse.json({ error: "No IT downtime records found for this period." }, { status: 404 });
    }

    const counts = { GREEN: 0, AMBER: 0, RED: 0, "NOT REPORTED": 0 } as Record<string, number>;
    records.forEach((r) => { const status = classify(r); counts[status] = (counts[status] || 0) + 1; });
    const reds = records.filter((r) => classify(r) === "RED");
    const ambers = records.filter((r) => classify(r) === "AMBER");

    const doc = new PDFDocument({
      size: "A4",
      layout: "landscape",
      margin: 42,
      bufferPages: true,
      info: { Title: "IT Downtime - ORMD Analysis Report", Author: "Nabil Bank KRI Demonstration System" },
    });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
    const done = new Promise<Buffer>((resolve, reject) => {
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);
    });

    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;
    const left = 42;
    const right = pageWidth - 42;
    const contentWidth = right - left;
    const green = "#176b3b";
    const dark = "#17452e";
    const muted = "#63776a";
    const line = "#dce8de";

    const centered = (value: string, y = doc.y, size = 9, color = dark, font = "Helvetica") => {
      doc.fillColor(color).font(font).fontSize(size).text(value, left, y, { width: contentWidth, align: "center" });
    };

    const sectionHeading = (value: string) => {
      doc.moveDown(0.55);
      const y = doc.y;
      doc.save().fillColor("#eaf3eb").roundedRect(left + contentWidth * 0.28, y, contentWidth * 0.44, 25, 5).fill().restore();
      doc.fillColor(dark).font("Helvetica-Bold").fontSize(11).text(value, left, y + 7, { width: contentWidth, align: "center" });
      doc.y = y + 34;
    };

    const paragraph = (value: string, align: "justify" | "center" = "justify") => {
      doc.fillColor("#34483b").font("Helvetica").fontSize(8.8)
        .text(value, left + 10, doc.y, { width: contentWidth - 20, align, lineGap: 2 });
      doc.moveDown(0.15);
    };

    const drawTableHeader = () => {
      const y = doc.y;
      doc.save().fillColor(dark).roundedRect(left, y, contentWidth, 24, 4).fill().restore();
      cols.forEach((column) => {
        doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(7.5)
          .text(column.title, column.x + 3, y + 8, { width: column.width - 6, align: column.title === "Incident description" ? "left" : "center" });
      });
      doc.y = y + 29;
    };

    // Branded cover header: balanced spacing and centred report identity.
    doc.moveDown(0.5);
    centered("NABIL BANK", doc.y, 10, green, "Helvetica-Bold");
    doc.moveDown(0.25);
    centered("OPERATIONAL RISK MANAGEMENT DEPARTMENT", doc.y, 8, muted, "Helvetica-Bold");
    doc.moveDown(0.85);
    centered("IT DOWNTIME", doc.y, 22, dark, "Helvetica-Bold");
    doc.moveDown(0.15);
    centered("ORMD ANALYSIS REPORT", doc.y, 14, green, "Helvetica-Bold");
    doc.moveDown(0.55);
    centered(
      "Reporting period: " + (period || "All available periods") + "   |   Generated: " +
      new Date().toLocaleString("en-GB", { timeZone: "Asia/Kathmandu" }) + " (Nepal time)",
      doc.y, 8.5, muted,
    );
    doc.moveDown(0.8);
    doc.save().strokeColor(line).lineWidth(1.2).moveTo(left, doc.y).lineTo(right, doc.y).stroke().restore();
    doc.moveDown(0.8);

    // Four equal-width KPI tiles, with all labels and values optically centred.
    const metrics: [string, number, string][] = [
      ["TOTAL RECORDS", records.length, "#f0f5f0"],
      ["GREEN", counts.GREEN, "#e8f5eb"],
      ["AMBER", counts.AMBER, "#fff4df"],
      ["RED · RCA TRIGGER", counts.RED, "#fce9e9"],
    ];
    const gap = 12;
    const tileWidth = (contentWidth - gap * 3) / 4;
    const tileY = doc.y;
    metrics.forEach(([label, value, background], index) => {
      const x = left + index * (tileWidth + gap);
      doc.save().fillColor(background).roundedRect(x, tileY, tileWidth, 58, 7).fill().restore();
      doc.fillColor(muted).font("Helvetica-Bold").fontSize(7.5)
        .text(label, x + 8, tileY + 11, { width: tileWidth - 16, align: "center" });
      const valueColor = label.startsWith("RED") ? "#ad343d" : dark;
      doc.fillColor(valueColor).font("Helvetica-Bold").fontSize(20)
        .text(String(value), x + 8, tileY + 27, { width: tileWidth - 16, align: "center" });
    });
    doc.y = tileY + 73;

    sectionHeading("1. Executive summary");
    paragraph(
      "This report summarizes " + records.length + " IT downtime record(s) received for " +
      (period || "the selected reporting period") + ". " + counts.RED +
      " Red record(s) exceeded the 120-minute tolerance and require detailed incident analysis and root cause analysis (RCA). " +
      counts.AMBER + " Amber record(s) fell within the 60–120 minute band and should be reviewed for preventive action. " +
      "ORMD must validate the reported facts and decide whether escalation to ORMC is warranted.",
      "center",
    );

    sectionHeading("2. Tolerance and classification");
    paragraph("Green: below 60 minutes. Amber: 60 to 120 minutes inclusive. Red: above 120 minutes. Reported hours are converted to minutes for classification. The same threshold is applied to the reported IT components and affected locations.");

    sectionHeading("3. Incident register");
    const cols = [
      { title: "Period", x: left, width: 65 },
      { title: "KRI / component", x: left + 67, width: 155 },
      { title: "Location", x: left + 224, width: 75 },
      { title: "Hours", x: left + 301, width: 54 },
      { title: "RAG", x: left + 357, width: 55 },
      { title: "Incident description", x: left + 414, width: contentWidth - 414 },
    ];
    drawTableHeader();

    records.forEach((record, index) => {
      const status = classify(record);
      const description = String(record.remarks || "—");
      const rowHeight = Math.max(29, Math.min(50,
        doc.heightOfString(description, { width: cols[5].width - 12, font: "Helvetica", fontSize: 7.5 }) + 10,
      ));
      if (doc.y + rowHeight > pageHeight - 52) {
        doc.addPage();
        drawTableHeader();
      }
      const y = doc.y;
      if (index % 2 === 0) {
        doc.save().fillColor("#f5f8f5").rect(left, y - 2, contentWidth, rowHeight).fill().restore();
      }
      const values = [
        String(record.period || ""),
        String(record.component || record.title || "IT service"),
        String(record.location || "—"),
        String(record.totalHours ?? record.actual ?? "—"),
        status,
        description,
      ];
      cols.forEach((column, columnIndex) => {
        const color = columnIndex === 4 && status === "RED" ? "#ad343d"
          : columnIndex === 4 && status === "AMBER" ? "#8a6018"
          : columnIndex === 4 && status === "GREEN" ? green : "#34483b";
        doc.fillColor(color).font(columnIndex === 4 ? "Helvetica-Bold" : "Helvetica").fontSize(7.5)
          .text(values[columnIndex], column.x + 5, y + 5, {
            width: column.width - 10,
            height: rowHeight - 7,
            ellipsis: true,
            align: columnIndex === 5 ? "left" : "center",
            valign: "center",
          });
      });
      doc.y = y + rowHeight;
    });

    doc.addPage();
    sectionHeading("4. ORMD review and action requirements");
    paragraph("Red records require a documented RCA. For each incident, ORMD should confirm the timeline, affected service and locations, customer and transaction impact, recovery method, DR-site activation where applicable, contributing control weaknesses and whether the event has occurred previously. Corrective and preventive actions should have a named owner and target completion date.");
    doc.moveDown(0.35);
    if (!reds.length) paragraph("No Red incidents were identified in the submitted records for this period.", "center");
    reds.forEach((record, index) => {
      const title = "RED " + (index + 1) + " · " + String(record.component || record.title || "IT component") + " · " + String(record.location || "Location not specified");
      doc.fillColor("#ad343d").font("Helvetica-Bold").fontSize(9.5).text(title, left + 8, doc.y, { width: contentWidth - 16, align: "center" });
      doc.moveDown(0.25);
      paragraph("Downtime: " + String(record.totalHours ?? record.actual ?? "—") + " hour(s). Incident: " + String(record.remarks || "No incident description provided."));
      paragraph("RCA / action record: Root cause: ______________________________   Impact: ______________________________   Action owner: __________________   Due date: ______________");
      doc.moveDown(0.3);
    });

    sectionHeading("5. Amber records for preventive review");
    if (!ambers.length) paragraph("No Amber records were identified.", "center");
    ambers.forEach((record, index) => {
      paragraph((index + 1) + ". " + String(record.component || record.title || "IT component") + " · " +
        String(record.location || "Location not specified") + " · " +
        String(record.totalHours ?? record.actual ?? "—") + " hour(s): " +
        String(record.remarks || "No remarks provided."));
    });

    sectionHeading("6. ORMC paper – recommended contents");
    [
      "Incident overview, affected service and location(s)",
      "Duration, incident timeline and business/customer impact",
      "Root cause, contributing factors and control weaknesses",
      "Recovery, workaround and DR-site activation details",
      "Corrective/preventive actions, accountable owner and target date",
      "Repeat occurrence, residual risk and ORMD recommendation",
    ].forEach((item, index) => {
      doc.fillColor("#34483b").font("Helvetica").fontSize(8.8)
        .text((index + 1) + ".  " + item, left + 18, doc.y, { width: contentWidth - 36, align: "left" });
      doc.moveDown(0.18);
    });

    sectionHeading("7. ORMD conclusion and approval");
    paragraph("ORMD assessment / recommendation: ______________________________________________________________________________________");
    paragraph("ORMD reviewer: __________________________________     Review date: __________________     ORMC escalation:  Yes / No / Pending");
    doc.moveDown(0.5);
    doc.fillColor(muted).font("Helvetica-Oblique").fontSize(7.5)
      .text("Prepared from submitted demonstration data for ORMD review. This is a decision-support report, not an approved ORMC paper. Validate source data, complete RCA and obtain appropriate approvals before formal circulation. Use synthetic data only.", left + 10, doc.y, { width: contentWidth - 20, align: "center", lineGap: 2 });

    // Consistent footer and page numbering on every page.
    const pageRange = doc.bufferedPageRange();
    for (let page = 0; page < pageRange.count; page += 1) {
      doc.switchToPage(pageRange.start + page);
      const footerY = pageHeight - 27;
      doc.save().strokeColor(line).lineWidth(0.6).moveTo(left, footerY - 7).lineTo(right, footerY - 7).stroke().restore();
      doc.fillColor(muted).font("Helvetica").fontSize(7)
        .text("NABIL BANK  |  OPERATIONAL RISK MANAGEMENT", left, footerY, { width: contentWidth * 0.7, align: "left" });
      doc.fillColor(muted).font("Helvetica").fontSize(7)
        .text("Page " + (page + 1) + " of " + pageRange.count, left + contentWidth * 0.7, footerY, { width: contentWidth * 0.3, align: "right" });
    }

    doc.end();
    const pdf = await done;
    return new NextResponse(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="IT_ORMD_Analysis_Report.pdf"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to generate report." }, { status: 503 });
  }
}
