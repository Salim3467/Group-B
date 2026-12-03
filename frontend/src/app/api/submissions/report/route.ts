import { NextRequest, NextResponse } from "next/server";
import PDFDocument from "pdfkit";
import { listCentralSubmissions } from "@/lib/central-submissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type ITRecord = { title?:string; component?:string; location?:string; totalHours?:string; actual?:string; remarks?:string; riskStatus?:string; requiresRca?:boolean };
function classify(row:ITRecord){if(row.riskStatus)return row.riskStatus;const h=Number(row.totalHours??row.actual);if(!Number.isFinite(h)||h<0)return "NOT REPORTED";return h*60<60?"GREEN":h*60<=120?"AMBER":"RED";}
export async function GET(request:NextRequest){
 try{
  const department=request.nextUrl.searchParams.get("department")||"IT",period=request.nextUrl.searchParams.get("period")||"";
  if(department!=="IT")return NextResponse.json({error:"This report is currently available for IT submissions only."},{status:400});
  const submissions=await listCentralSubmissions() as any[];
  const selected=submissions.filter(s=>s.department==="IT"&&(!period||s.period===period));
  const records=selected.flatMap(s=>(Array.isArray(s.rows)?s.rows:[]).map((r:ITRecord)=>({...r,period:s.period,submittedAt:s.submittedAt,submittedBy:s.submittedBy})));
  if(!records.length)return NextResponse.json({error:"No IT downtime records found for this period."},{status:404});
  const counts={GREEN:0,AMBER:0,RED:0,"NOT REPORTED":0} as Record<string,number>;records.forEach(r=>counts[classify(r)]=(counts[classify(r)]||0)+1);
  const reds=records.filter(r=>classify(r)==="RED"),ambers=records.filter(r=>classify(r)==="AMBER");
  const doc=new PDFDocument({size:"A4",layout:"landscape",margin:38,bufferPages:true,info:{Title:"IT Downtime - ORMD Analysis Report",Author:"Nabil Bank KRI Demonstration System"}});
  const chunks:Buffer[]=[];doc.on("data",c=>chunks.push(Buffer.from(c)));const done=new Promise<Buffer>((resolve,reject)=>{doc.on("end",()=>resolve(Buffer.concat(chunks)));doc.on("error",reject);});
  const green="#176b3b",dark="#17452e",muted="#63776a",line="#dce8de";
  const heading=(t:string)=>{doc.moveDown(.45).fillColor(dark).font("Helvetica-Bold").fontSize(12).text(t);doc.moveDown(.25);};
  const paragraph=(t:string)=>doc.fillColor("#34483b").font("Helvetica").fontSize(9).text(t,{lineGap:2});
  doc.fillColor(green).font("Helvetica-Bold").fontSize(9).text("NABIL BANK  |  OPERATIONAL RISK MANAGEMENT");
  doc.moveDown(.6).fillColor(dark).font("Helvetica-Bold").fontSize(21).text("IT DOWNTIME");
  doc.fillColor(dark).font("Helvetica-Bold").fontSize(15).text("ORMD Analysis Report");
  doc.moveDown(.3).fillColor(muted).font("Helvetica").fontSize(9).text("Reporting period: "+(period||"All available periods")+"     Generated: "+new Date().toLocaleString("en-GB",{timeZone:"Asia/Kathmandu"})+" (Nepal time)");
  doc.moveDown(.8);doc.strokeColor(line).moveTo(38,doc.y).lineTo(804,doc.y).stroke();doc.moveDown(.8);
  const metrics=[["TOTAL RECORDS",records.length],["GREEN",counts.GREEN],["AMBER",counts.AMBER],["RED · RCA TRIGGER",counts.RED]];
  const x0=38,w=180,gap=12,y=doc.y;
  metrics.forEach(([label,value],i)=>{const x=x0+i*(w+gap);doc.roundedRect(x,y,w,54,6).fill("#f1f6f1");doc.fillColor(muted).font("Helvetica-Bold").fontSize(8).text(String(label),x+10,y+10,{width:w-20,align:"center"});doc.fillColor(dark).font("Helvetica-Bold").fontSize(19).text(String(value),x+10,y+25,{width:w-20,align:"center"});});doc.y=y+70;
  heading("1. Executive summary");
  paragraph("This report summarizes "+records.length+" IT downtime record(s) received for "+(period||"the selected reporting period")+". "+counts.RED+" Red record(s) exceeded the 120-minute tolerance and require detailed incident analysis and root cause analysis (RCA). "+counts.AMBER+" Amber record(s) fell within the 60–120 minute band and should be reviewed for preventive action. ORMD must validate the reported facts and decide whether escalation to ORMC is warranted.");
  heading("2. Tolerance and classification");
  paragraph("Green: below 60 minutes. Amber: 60 to 120 minutes inclusive. Red: above 120 minutes. Reported hours are converted to minutes for classification. The same threshold is applied to the reported IT components and affected locations.");
  heading("3. Incident register");
  const cols=[{t:"Period",x:38,w:65},{t:"KRI / component",x:105,w:155},{t:"Location",x:262,w:75},{t:"Hours",x:339,w:48},{t:"RAG",x:389,w:48},{t:"Incident description",x:439,w:365}];
  const drawHeader=()=>{const yy=doc.y;doc.rect(38,yy,766,22).fill(dark);cols.forEach(c=>doc.fillColor("#fff").font("Helvetica-Bold").fontSize(7.5).text(c.t,c.x+3,yy+7,{width:c.w-6}));doc.y=yy+27;};
  drawHeader();
  records.forEach((r,i)=>{const s=classify(r);const desc=String(r.remarks||"—");const h=Math.max(28,Math.min(48,doc.heightOfString(desc,{width:359,font:"Helvetica",fontSize:7.5})+9));if(doc.y+h>535){doc.addPage();drawHeader();}const yy=doc.y;if(i%2===0)doc.rect(38,yy-2,766,h).fill("#f5f8f5");const vals=[String(r.period||""),String(r.component||r.title||"IT service"),String(r.location||"—"),String(r.totalHours??r.actual??"—"),s,desc];cols.forEach((c,j)=>{const color=j===4&&s==="RED"?"#ad343d":j===4&&s==="AMBER"?"#8a6018":j===4&&s==="GREEN"?green:"#34483b";doc.fillColor(color).font(j===4?"Helvetica-Bold":"Helvetica").fontSize(7.5).text(vals[j],c.x+3,yy+4,{width:c.w-6,height:h-5,ellipsis:true});});doc.y=yy+h;});
  doc.addPage();heading("4. ORMD review and action requirements");
  paragraph("Red records require a documented RCA. For each incident, ORMD should confirm the timeline, affected service and locations, customer and transaction impact, recovery method, DR-site activation where applicable, contributing control weaknesses and whether the event has occurred previously. Corrective and preventive actions should have a named owner and target completion date.");
  doc.moveDown(.5);
  if(!reds.length)paragraph("No Red incidents were identified in the submitted records for this period.");
  reds.forEach((r,i)=>{doc.fillColor("#ad343d").font("Helvetica-Bold").fontSize(10).text("RED "+(i+1)+" · "+String(r.component||r.title||"IT component")+" · "+String(r.location||"Location not specified"));paragraph("Downtime: "+String(r.totalHours??r.actual??"—")+" hour(s). Incident: "+String(r.remarks||"No incident description provided."));paragraph("RCA / action record: Root cause: ______________________________   Impact: ______________________________   Action owner: __________________   Due date: ______________");doc.moveDown(.45);});
  heading("5. Amber records for preventive review");
  if(!ambers.length)paragraph("No Amber records were identified.");
  ambers.forEach((r,i)=>paragraph((i+1)+". "+String(r.component||r.title||"IT component")+" · "+String(r.location||"Location not specified")+" · "+String(r.totalHours??r.actual??"—")+" hour(s): "+String(r.remarks||"No remarks provided.")));
  heading("6. ORMC paper – recommended contents");
  ["Incident overview, affected service and location(s)","Duration, incident timeline and business/customer impact","Root cause, contributing factors and control weaknesses","Recovery, workaround and DR-site activation details","Corrective/preventive actions, accountable owner and target date","Repeat occurrence, residual risk and ORMD recommendation"].forEach(t=>doc.fillColor("#34483b").font("Helvetica").fontSize(9).text("• "+t,{indent:8}));
  heading("7. ORMD conclusion and approval");
  paragraph("ORMD assessment / recommendation: ______________________________________________________________________________________");
  paragraph("ORMD reviewer: __________________________________     Review date: __________________     ORMC escalation:  Yes / No / Pending");
  doc.moveDown(.8).fillColor(muted).font("Helvetica-Oblique").fontSize(8).text("Prepared from submitted demonstration data for ORMD review. This is a decision-support report, not an approved ORMC paper. Validate source data, complete RCA and obtain appropriate approvals before formal circulation. Use synthetic data only.");
  doc.end();const pdf=await done;
  return new NextResponse(new Uint8Array(pdf),{status:200,headers:{"Content-Type":"application/pdf","Content-Disposition":'attachment; filename="IT_ORMD_Analysis_Report.pdf"',"Cache-Control":"no-store"}});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Unable to generate report."},{status:503});}
}
