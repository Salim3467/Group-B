"use client";

import { useState } from "react";

type ImportedRow = { parameter: string; regulatoryLimit: string; toleranceThreshold: string; actual: string; direction: string; asAt: string; assessment: string };
type ImportResult = {
  file_name: string; sheet_name: string; total_rows: number; missing_regulatory_limits: number;
  missing_tolerance_thresholds: number; has_actual_values: boolean; assessed_rows: number;
  regulatory_breaches: number; tolerance_breaches: number; status: string; headers: string[]; rows: ImportedRow[];
};
const cell = {padding:11,borderBottom:"1px solid #edf1f5",textAlign:"left" as const};
const badge = (status:string) => status==="REGULATORY BREACH"?"#fde8e8":status==="INTERNAL TOLERANCE BREACH"?"#fff2d8":status==="WITHIN TOLERANCE"?"#e7f5ed":"#eef1f3";

export default function FinancePlanningUpload() {
  const [file,setFile]=useState<File|null>(null);
  const [period,setPeriod]=useState("");
  const [result,setResult]=useState<ImportResult|null>(null);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  async function validate(){
    if(!period.trim()){setMessage("Please enter the reporting period.");return;}
    if(!file){setMessage("Please select the monthly Finance & Planning workbook.");return;}
    setBusy(true);setMessage("");setResult(null);
    try{
      const form=new FormData();form.append("file",file);
      const response=await fetch("/api/finance-planning/inspect",{method:"POST",body:form});
      const data=await response.json();if(!response.ok)throw new Error(data.detail||"Workbook validation failed.");
      setResult(data);
      const saved=await fetch("/api/submissions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({period,submissionType:"FINANCE & PLANNING REGULATORY UPLOAD",fileName:file.name,data})});
      const savedResult=await saved.json();if(!saved.ok)throw new Error(savedResult.error||"Workbook was assessed but could not be saved to ORMD.");
      setMessage(data.status==="ASSESSED"?"Workbook assessed and saved centrally. ORMD Admin can now view the uploaded data and breach summary.":"Workbook read and saved centrally. ORMD Admin can view the upload; missing values remain pending assessment.");
    }catch(error){setMessage(error instanceof Error?error.message:"Workbook validation failed.");}
    finally{setBusy(false);}
  }
  return <main style={{minHeight:"100vh",background:"#f4f6fa",color:"#17243a",padding:28,fontFamily:"Arial,sans-serif"}}>
    <div style={{maxWidth:1240,margin:"0 auto"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap"}}><span style={{fontSize:12,color:"#64748b",fontWeight:700}}>FINANCE & PLANNING · SECURE DEMO WORKSPACE</span><button onClick={async()=>{await fetch("/api/auth/logout",{method:"POST"});window.location.assign("/");}} style={{background:"#fff",border:"1px solid #cbd5e1",borderRadius:7,padding:"9px 13px",color:"#334155",fontWeight:700,cursor:"pointer"}}>Logout</button></div>
      <header style={{margin:"20px 0"}}><div style={{fontSize:12,letterSpacing:1.5,color:"#64748b",fontWeight:700}}>REGULATORY COMPLIANCE MONITORING</div><h1 style={{fontSize:28,margin:"8px 0"}}>Finance & Planning – Excel Upload</h1><p style={{color:"#64748b",margin:0}}>Enter the reporting period, upload the workbook, and submit the assessed dataset to the central ORMD portal.</p></header>
      <section style={{background:"#fff",border:"1px solid #e1e7ef",borderRadius:12,padding:22,marginBottom:18}}>
        <div style={{display:"flex",gap:16,flexWrap:"wrap",alignItems:"end"}}>
          <label style={{display:"grid",gap:7,fontSize:12,fontWeight:700}}>Reporting period<input value={period} onChange={e=>setPeriod(e.target.value)} placeholder="e.g. 2083/09" style={{padding:11,border:"1px solid #cbd5e1",borderRadius:7}}/></label>
          <label style={{display:"grid",gap:7,fontSize:12,fontWeight:700,flex:"1 1 300px"}}>Excel workbook (.xlsx)<input type="file" accept=".xlsx" onChange={e=>{setFile(e.target.files?.[0]??null);setResult(null);setMessage("");}} style={{padding:9,border:"1px dashed #94a3b8",borderRadius:7}}/></label>
          <button onClick={validate} disabled={!file||busy} style={{background:"#173f70",color:"#fff",border:0,borderRadius:7,padding:"12px 17px",fontWeight:700,cursor:"pointer"}}>{busy?"Assessing…":"Validate & assess"}</button>
        </div>
        {message&&<p role="status" style={{fontSize:13,color:"#334155",marginBottom:0}}>{message}</p>}
      </section>
      {result&&<>
        <section style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:10,marginBottom:16}}>
          {[["Parameters",result.total_rows],["Assessed",result.assessed_rows],["Tolerance breaches",result.tolerance_breaches],["Regulatory breaches",result.regulatory_breaches],["Missing tolerance",result.missing_tolerance_thresholds]].map(([label,value])=><article key={String(label)} style={{background:"#fff",border:"1px solid #e1e7ef",borderRadius:9,padding:14}}><div style={{fontSize:11,color:"#64748b"}}>{label}</div><b style={{fontSize:25}}>{value}</b></article>)}
        </section>
        <section style={{background:"#fff",border:"1px solid #e1e7ef",borderRadius:12,padding:18,overflowX:"auto"}}>
          <h2 style={{fontSize:16,marginTop:0}}>Parameter-level assessment</h2>
          <table style={{borderCollapse:"collapse",width:"100%",fontSize:12,minWidth:950}}>
            <thead><tr>{["Regulatory parameter","Regulatory limit","Internal tolerance","Monthly actual","Direction","As at","Assessment"].map(h=><th key={h} style={{...cell,background:"#f1f5f9",fontWeight:700}}>{h}</th>)}</tr></thead>
            <tbody>{result.rows.map((r,i)=><tr key={i}><td style={cell}>{r.parameter}</td><td style={cell}>{r.regulatoryLimit||"—"}</td><td style={cell}>{r.toleranceThreshold||"—"}</td><td style={cell}>{r.actual||"—"}</td><td style={cell}>{r.direction||"—"}</td><td style={cell}>{r.asAt||"—"}</td><td style={cell}><span style={{display:"inline-block",padding:"5px 8px",borderRadius:5,background:badge(r.assessment),fontWeight:700,whiteSpace:"nowrap"}}>{r.assessment}</span></td></tr>)}</tbody>
          </table>
          <p style={{fontSize:11,color:"#7b8991",lineHeight:1.6,marginBottom:0}}>Assessment requires numeric actual, regulatory limit, internal tolerance threshold and explicit HIGHER / LOWER direction. The system does not invent missing thresholds or infer indicator direction. Confirm threshold semantics and workbook column mapping against the Bank-approved template before operational use.</p>
        </section>
      </>}
      <p style={{fontSize:10,color:"#8b989e",marginTop:16}}>Demo: uploaded assessment is stored centrally and is visible to ORMD Admin when shared storage is configured.</p>
    </div>
  </main>;
}
