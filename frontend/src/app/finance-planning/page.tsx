"use client";

import { useState } from "react";

type ImportedRow = { parameter: string; limit: string; actual: string; asAt: string };
type ImportResult = {
  file_name: string; sheet_name: string; total_rows: number; missing_limits: number;
  has_actual_values: boolean; status: string; headers: string[]; rows: ImportedRow[];
};

export default function FinancePlanningUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [period, setPeriod] = useState("2083/08");
  const [result, setResult] = useState<ImportResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function validate() {
    if (!file) { setMessage("Please select the monthly Finance & Planning workbook."); return; }
    setBusy(true); setMessage(""); setResult(null);
    try {
      const form = new FormData(); form.append("file", file);
      const response = await fetch("/api/finance-planning/inspect", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Workbook validation failed.");
      setResult(data);
      setMessage(data.has_actual_values && data.missing_limits === 0
        ? "Workbook structure validated. Submit it to ORMD for review."
        : "Workbook read successfully. It appears to be a reference register or is missing monthly actual values; see the note below.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Workbook validation failed.");
    } finally { setBusy(false); }
  }

  return (
    <main style={{minHeight:"100vh",background:"#f4f6fa",color:"#17243a",padding:"28px",fontFamily:"Arial,sans-serif"}}>
      <div style={{maxWidth:1180,margin:"0 auto"}}>
        <a href="/" style={{color:"#315b91",textDecoration:"none"}}>← Back to KRI dashboard</a>
        <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:20,margin:"20px 0"}}>
          <div><div style={{fontSize:12,letterSpacing:1.5,color:"#64748b",fontWeight:700}}>REGULATORY COMPLIANCE MONITORING</div><h1 style={{fontSize:30,margin:"8px 0"}}>Finance & Planning – Excel Upload</h1><p style={{color:"#64748b",margin:0}}>Upload the monthly regulatory parameters workbook for ORMD review.</p></div>
          <span style={{background:"#e8eef8",padding:"9px 13px",borderRadius:20,fontSize:12,fontWeight:700}}>FINANCE & PLANNING</span>
        </header>

        <section style={{background:"#fff",border:"1px solid #e1e7ef",borderRadius:14,padding:24,marginBottom:20}}>
          <h2 style={{fontSize:19,marginTop:0}}>Monthly submission</h2>
          <div style={{display:"grid",gridTemplateColumns:"minmax(180px,1fr) minmax(260px,2fr)",gap:18,alignItems:"end"}}>
            <label style={{display:"grid",gap:8,fontSize:13,fontWeight:700}}>Reporting period (Nepali month)<input value={period} onChange={e=>setPeriod(e.target.value)} style={{padding:12,border:"1px solid #cbd5e1",borderRadius:8,fontSize:15}} /></label>
            <label style={{display:"grid",gap:8,fontSize:13,fontWeight:700}}>Select Excel workbook (.xlsx)<input type="file" accept=".xlsx" onChange={e=>{setFile(e.target.files?.[0]??null);setResult(null);setMessage("");}} style={{padding:10,border:"1px dashed #94a3b8",borderRadius:8,background:"#f8fafc"}} /></label>
          </div>
          {file && <p style={{fontSize:13,color:"#475569"}}>Selected: <b>{file.name}</b> · {(file.size/1024).toFixed(1)} KB</p>}
          <button onClick={validate} disabled={!file||busy} style={{marginTop:12,background:"#173f70",color:"#fff",border:0,borderRadius:8,padding:"12px 18px",fontWeight:700,cursor:"pointer",opacity:(!file || busy) ? 0.55 : 1}}>{busy?"Validating workbook…":"Validate & preview workbook"}</button>
          {message && <p role="status" style={{marginBottom:0,color:"#334155",fontSize:14}}>{message}</p>}
        </section>

        {result && <>
          <section style={{background:"#fff",border:"1px solid #e1e7ef",borderRadius:14,padding:20,marginBottom:20}}>
            <h2 style={{fontSize:18,marginTop:0}}>Upload validation summary</h2>
            <div style={{display:"flex",flexWrap:"wrap",gap:24}}>
              <div><small style={{color:"#64748b"}}>WORKSHEET</small><div><b>{result.sheet_name}</b></div></div>
              <div><small style={{color:"#64748b"}}>PARAMETERS FOUND</small><div><b>{result.total_rows}</b></div></div>
              <div><small style={{color:"#64748b"}}>MISSING LIMITS</small><div><b>{result.missing_limits}</b></div></div>
              <div><small style={{color:"#64748b"}}>MONTHLY ACTUALS</small><div><b>{result.has_actual_values?"Detected":"Not detected"}</b></div></div>
            </div>
            {!result.has_actual_values && <p style={{background:"#fff7e6",padding:13,borderRadius:8,color:"#854d0e",fontSize:13,lineHeight:1.5}}>The uploaded workbook contains regulatory parameter definitions/limits but no identifiable monthly actual-value column. The current source workbook can be imported as a reference register. To calculate monthly compliance status, Finance & Planning must include a reported/actual value for each applicable parameter, or the bank must approve a separate monthly data template. No Green/Amber/Red status is inferred from limits alone.</p>}
            <p style={{fontSize:12,color:"#64748b",marginBottom:0}}>Reporting period selected: {period} · File: {result.file_name}. This prototype displays the parsed preview; permanent storage and submission routing require the production database integration.</p>
          </section>
          <section style={{background:"#fff",border:"1px solid #e1e7ef",borderRadius:14,padding:20,overflowX:"auto"}}>
            <h2 style={{fontSize:18,marginTop:0}}>Imported regulatory parameters</h2>
            <table style={{borderCollapse:"collapse",width:"100%",fontSize:13,minWidth:700}}>
              <thead><tr>{["Regulatory parameter","Regulatory limit / provision","Monthly actual","As at"].map(x=><th key={x} style={{textAlign:"left",padding:11,background:"#f1f5f9",borderBottom:"1px solid #dbe3ed"}}>{x}</th>)}</tr></thead>
              <tbody>{result.rows.map((row,i)=><tr key={i}>{[row.parameter,row.limit||"—",row.actual||"—",row.asAt||"—"].map((v,j)=><td key={j} style={{padding:11,borderBottom:"1px solid #edf1f5"}}>{v}</td>)}</tr>)}</tbody>
            </table>
          </section>
        </>}
      </div>
    </main>
  );
}
