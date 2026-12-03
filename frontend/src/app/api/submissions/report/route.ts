import { NextRequest, NextResponse } from "next/server";
import PDFDocument from "pdfkit";
import { listCentralSubmissions } from "@/lib/central-submissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ITRecord = { title?: string; component?: string; location?: string; totalHours?: string; actual?: string; remarks?: string; riskStatus?: string; requiresRca?: boolean };

function classify(row: ITRecord) {
  if (row.riskStatus) return row.riskStatus;
  const hours = Number(row.totalHours ?? row.actual);
  if (!Number.isFinite(hours) || hours < 0) return "NOT REPORTED";
  const minutes = hours * 60;
  return minutes < 60 ? "GREEN" : minutes <= 120 ? "AMBER" : "RED";
}

export async function GET(request: NextRequest) {
  try {
    const department = request.nextUrl.searchParams.get("department") || "IT";
    const period = request.nextUrl.searchParams.get("period") || "";
    if (department !== "IT") return NextResponse.json({ error: "This report is currently available for IT submissions only." }, { status: 400 });
    const submissions = await listCentralSubmissions() as any[];
    const selected = submissions.filter(s => s.department === "IT" && (!period || s.period === period));
    const records = selected.flatMap(s => (Array.isArray(s.rows) ? s.rows : []).map((row: ITRecord) => ({ ...row, period: s.period, submittedAt: s.submittedAt })));
    if (!records.length) return NextResponse.json({ error: "No IT downtime records were found for the selected period." }, { status: 404 });
    const counts = { GREEN: 0, AMBER: 0, RED: 0, "NOT REPORTED": 0 } as Record<string, number>;
    records.forEach(row => { counts[classify(row)] = (counts[classify(row)] || 0) + 1; });
    const redRows = records.filter(row => classify(row) === "RED");
    const doc = new PDFDocument({ size: "A4", layout: "landscape", margin: 38, bufferPages: true, info: { Title: "IT Downtime - ORMD Analysis Report", Author: "KRI Management System" } });
    const chunks: Buffer[] = [];
    doc.on("data", chunk => chunks.push(Buffer.from(chunk)));
    const completed = new Promise<Buffer>((resolve, reject) => { doc.on("end", () => resolve(Buffer.concat(chunks))); doc.on("error", reject); });
    const navy = "#15364d";
    doc.fillColor(navy).font("Helvetica-Bold").fontSize(18).text("IT DOWNTIME – ORMD ANALYSIS REPORT", { align: "center" });
    doc.moveDown(0.25).fillColor("#52616b").font("Helvetica").fontSize(9).text("Reporting period: " + (period || "All available periods") + "  |  Generated: " + new Date().toLocaleString("en-GB", { timeZone: "Asia/Kathmandu" }) + " (Nepal time)", { align: "center" });
    doc.moveDown(1);
    const stats = [["TOTAL RECORDS", String(records.length)], ["GREEN", String(counts.GREEN)], ["AMBER", String(counts.AMBER)], ["RED / RCA TRIGGER", String(counts.RED)]];
    stats.forEach((item, i) => {
      const x = 38 + i * 178;
      doc.roundedRect(x, doc.y, 164, 45, 5).fill("#f0f4f7");
      doc.fillColor("#536575").font("Helvetica-Bold").fontSize(8).text(item[0], x + 8, doc.y + 8, { width: 148, align: "center" });
      doc.fillColor(navy).fontSize(16).text(item[1], x + 8, doc.y + 22, { width: 148, align: "center" });
    });
    doc.y += 62;
    doc.fillColor(navy).font("Helvetica-Bold").fontSize(12).text("Assessment methodology");
    doc.fillColor("#263746").font("Helvetica").fontSize(9).text("System outage tolerance: Green < 60 minutes; Amber 60–120 minutes inclusive; Red > 120 minutes. Reported hours are converted to minutes for classification. Red is a mandatory detailed-analysis and root-cause-analysis trigger for ORMD review and ORMC reporting.");
    doc.moveDown(0.8);
    doc.fillColor(navy).font("Helvetica-Bold").fontSize(12).text("Incident register");
    const cols = [{t:"Period",x:38,w:60},{t:"KRI title / component",x:101,w:155},{t:"Location",x:260,w:70},{t:"Hours",x:333,w:50},{t:"Status",x:386,w:58},{t:"Incident remarks",x:447,w:310}];
    const drawHeader = () => {
      const y=doc.y; doc.rect(38,y,719,22).fill(navy);
      cols.forEach(c=>doc.fillColor("#fff").font("Helvetica-Bold").fontSize(7.5).text(c.t,c.x+3,y+7,{width:c.w-6,lineBreak:false}));
      doc.y=y+27;
    };
    drawHeader();
    records.forEach((row,index) => {
      const status=classify(row); const y=doc.y; const height=30;
      if(y+height>530){doc.addPage();drawHeader();}
      const yy=doc.y;
      if(index%2===0)doc.rect(38,yy-2,719,height).fill("#f4f7f9");
      const vals=[String(row.period||""),String(row.component||row.indicator||""),String(row.location||""),String(row.totalHours??row.actual??""),status,String(row.remarks||"")];
      cols.forEach((c,i)=>doc.fillColor(i===4&&status==="RED"?"#b42318":i===4&&status==="AMBER"?"#9a6700":"#263746").font(i===4?"Helvetica-Bold":"Helvetica").fontSize(7.2).text(vals[i],c.x+3,yy+4,{width:c.w-6,height:22,ellipsis:true,lineBreak:true}));
      doc.y=yy+height;
    });
    doc.addPage();
    doc.fillColor(navy).font("Helvetica-Bold").fontSize(14).text("ORMD review and ORMC escalation considerations");
    doc.moveDown(0.6);
    doc.fillColor("#263746").font("Helvetica").fontSize(9).text("The following Red incidents exceed the bank's documented 120-minute tolerance and require detailed incident analysis and root cause analysis. ORMD should validate the incident narrative, service impact, cause, recovery, repeat occurrence, control weaknesses and action ownership before deciding the ORMC escalation.");
    doc.moveDown(0.8);
    if(!redRows.length) doc.text("No Red incidents were identified in the selected dataset.");
    redRows.forEach((row,i)=>{
      doc.fillColor(navy).font("Helvetica-Bold").fontSize(10).text((i+1)+". "+String(row.component||row.indicator||"IT component")+" – "+String(row.location||"Location not stated"));
      doc.fillColor("#263746").font("Helvetica").fontSize(9).text("Downtime: "+String(row.totalHours??row.actual??"")+" hours. Description: "+String(row.remarks||"No description supplied."));
      doc.text("Required ORMD follow-up: document root cause; assess customer, transaction and operational impact; identify immediate containment and recovery actions; assign corrective/preventive action owner and target date; assess repeat incidents and residual risk; record ORMC reporting decision.");
      doc.moveDown(0.5);
    });
    doc.moveDown(0.8).fillColor(navy).font("Helvetica-Bold").fontSize(11).text("Recommended ORMC report contents");
    ["Incident summary and affected IT service/location(s)","Duration, timeline, service and business impact","Root cause and contributing factors","Recovery, workaround and DR-site activation details where relevant","Corrective/preventive actions, accountable owner and due date","Repeat occurrence, residual risk and ORMD recommendation"].forEach(item=>doc.fillColor("#263746").font("Helvetica").fontSize(9).text("• "+item));
    doc.moveDown(1).fillColor("#667784").font("Helvetica-Oblique").fontSize(8).text("Prepared from demo submissions for ORMD analysis. This is a decision-support report, not an approved ORMC paper. ORMD must validate facts, complete RCA and approve escalation. Use synthetic data only.");
    doc.end();
    const pdf=await completed;
    return new NextResponse(new Uint8Array(pdf),{status:200,headers:{"Content-Type":"application/pdf","Content-Disposition":'attachment; filename="IT_ORMD_Analysis_Report.pdf"',"Cache-Control":"no-store"}});
  } catch(error) {
    return NextResponse.json({error:error instanceof Error?error.message:"Unable to generate IT analysis report."},{status:503});
  }
}
