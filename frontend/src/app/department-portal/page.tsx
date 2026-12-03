"use client";

import { useEffect, useState } from "react";

type DataRow = { indicator: string; actual: string; threshold: string; unit: string; remarks: string };
const defaults: Record<string, string[]> = {
  IT: ["Core Banking System downtime (hours)", "SWIFT downtime (hours)", "Email downtime (hours)", "Data Centre downtime (hours)", "ATM downtime (hours)"],
  "Digital Banking": ["Mobile Banking downtime (hours)", "Internet Banking downtime (hours)", "e@nabil downtime (hours)", "corporatePAY downtime (hours)", "ATM downtime (hours)"],
  HR: ["Employee turnover (%)", "Critical position vacancies", "Employee-related incidents"],
  "Finance & Planning": ["Regulatory parameter / ratio"],
};

export default function DepartmentPortal() {
  const [department,setDepartment]=useState("");
  const [username,setUsername]=useState("");
  const [period,setPeriod]=useState("2083/09");
  const [rows,setRows]=useState<DataRow[]>([]);
  const [file,setFile]=useState<File|null>(null);
  const [notes,setNotes]=useState("");
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  const [history,setHistory]=useState<Record<string,unknown>[]>([]);

  async function load() {
    const response=await fetch("/api/auth/session");
    if(!response.ok){window.location.replace("/");return;}
    const session=await response.json();
    if(session.role==="admin"){window.location.replace("/admin");return;}
    setDepartment(session.department||session.role);setUsername(session.username||"");
    setRows((defaults[session.department||session.role]||[]).map(indicator=>({indicator,actual:"",threshold:"",unit:"",remarks:""})));
    const submissions=await fetch("/api/submissions");
    if(submissions.ok){const data=await submissions.json();setHistory(data.submissions||[]);}
  }
  useEffect(()=>{void load();},[]);

  function change(index:number,field:keyof DataRow,value:string){
    setRows(old=>old.map((row,i)=>i===index?{...row,[field]:value}:row));
  }
  function addRow(){setRows(old=>[...old,{indicator:"",actual:"",threshold:"",unit:"",remarks:""}]);}
  async function submit(){
    if(!period.trim()){setMessage("Please enter the reporting period.");return;}
    const filled=rows.filter(row=>row.indicator.trim()||row.actual.trim());
    if(!filled.length&&!file){setMessage("Enter at least one data row or attach an Excel/CSV file.");return;}
    if(filled.some(row=>!row.indicator.trim()||row.actual.trim()==="")){setMessage("Complete the indicator and actual value for each entered row.");return;}
    setBusy(true);setMessage("");
    try{
      const form=new FormData();form.append("period",period);form.append("notes",notes);form.append("rows",JSON.stringify(filled));
      if(file)form.append("file",file);
      const response=await fetch("/api/submissions",{method:"POST",body:form});
      const result=await response.json();if(!response.ok)throw new Error(result.error||"Submission failed.");
      setMessage("Submission saved centrally and is now visible in the ORMD Admin portal.");
      setFile(null);setNotes("");
      const refreshed=await fetch("/api/submissions");if(refreshed.ok){const data=await refreshed.json();setHistory(data.submissions||[]);}
    }catch(error){setMessage(error instanceof Error?error.message:"Submission failed.");}
    finally{setBusy(false);}
  }

  const field:React.CSSProperties={width:"100%",boxSizing:"border-box",padding:10,border:"1px solid #d5e0e6",borderRadius:7,fontSize:12};
  return <main style={{minHeight:"100vh",background:"#f3f6f8",color:"#183548",fontFamily:"Arial,sans-serif",padding:25}}>
    <div style={{maxWidth:1180,margin:"0 auto"}}>
      <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:15,flexWrap:"wrap",marginBottom:22}}>
        <div><div style={{fontSize:11,letterSpacing:1.5,color:"#168078",fontWeight:800}}>NABIL BANK · KRI MONITORING</div><h1 style={{fontSize:27,margin:"8px 0 5px"}}>{department||"Department"} – Data Submission Portal</h1><p style={{margin:0,color:"#6b7e88",fontSize:12}}>Welcome, {username}. Enter KRI actuals or upload the department workbook for ORMD review.</p></div>
        <button onClick={async()=>{await fetch("/api/auth/logout",{method:"POST"});window.location.assign("/");}} style={{background:"#fff",border:"1px solid #d6e1e5",borderRadius:8,padding:"10px 14px",fontWeight:700,cursor:"pointer"}}>Logout</button>
      </header>
      <section style={{background:"#fff",border:"1px solid #e0e8eb",borderRadius:12,padding:20,marginBottom:18}}>
        <h2 style={{fontSize:17,margin:"0 0 14px"}}>1. Reporting details</h2>
        <label style={{display:"grid",gap:7,maxWidth:250,fontSize:12,fontWeight:700}}>Reporting period<input value={period} onChange={e=>setPeriod(e.target.value)} placeholder="e.g. 2083/09" style={field}/></label>
      </section>
      <section style={{background:"#fff",border:"1px solid #e0e8eb",borderRadius:12,padding:20,marginBottom:18}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,flexWrap:"wrap"}}><div><h2 style={{fontSize:17,margin:"0 0 5px"}}>2. Insert KRI data</h2><p style={{fontSize:12,color:"#71818a",margin:0}}>Enter actual values and the applicable threshold/reference where available.</p></div><button onClick={addRow} style={{border:"1px solid #cbd9df",background:"#fff",borderRadius:7,padding:"9px 12px",fontWeight:700,cursor:"pointer"}}>+ Add indicator</button></div>
        <div style={{display:"grid",gap:10,marginTop:16}}>
          {rows.map((row,index)=><div key={index} style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:9,padding:12,border:"1px solid #e7edef",borderRadius:9}}>
            <label style={{fontSize:11,fontWeight:700,color:"#526979",display:"grid",gap:5}}>Indicator<input value={row.indicator} onChange={e=>change(index,"indicator",e.target.value)} style={field} placeholder="KRI name"/></label>
            <label style={{fontSize:11,fontWeight:700,color:"#526979",display:"grid",gap:5}}>Actual value<input value={row.actual} onChange={e=>change(index,"actual",e.target.value)} style={field} placeholder="Actual"/></label>
            <label style={{fontSize:11,fontWeight:700,color:"#526979",display:"grid",gap:5}}>Threshold / limit<input value={row.threshold} onChange={e=>change(index,"threshold",e.target.value)} style={field} placeholder="If applicable"/></label>
            <label style={{fontSize:11,fontWeight:700,color:"#526979",display:"grid",gap:5}}>Unit<input value={row.unit} onChange={e=>change(index,"unit",e.target.value)} style={field} placeholder="%, hours, count"/></label>
            <label style={{fontSize:11,fontWeight:700,color:"#526979",display:"grid",gap:5}}>Remarks<input value={row.remarks} onChange={e=>change(index,"remarks",e.target.value)} style={field} placeholder="Optional"/></label>
            <button onClick={()=>setRows(old=>old.filter((_,i)=>i!==index))} style={{alignSelf:"end",padding:10,border:0,background:"#fff1f0",color:"#9b3730",borderRadius:7,cursor:"pointer"}}>Remove</button>
          </div>)}
        </div>
      </section>
      <section style={{background:"#fff",border:"1px solid #e0e8eb",borderRadius:12,padding:20,marginBottom:18}}>
        <h2 style={{fontSize:17,margin:"0 0 7px"}}>3. Upload supporting data</h2><p style={{fontSize:12,color:"#71818a"}}>Upload the completed departmental Excel (.xlsx) or CSV workbook. Maximum 3 MB in this demo.</p>
        <input type="file" accept=".xlsx,.csv" onChange={e=>setFile(e.target.files?.[0]??null)} style={{fontSize:12}}/>
        {file&&<p style={{fontSize:12,color:"#176f68"}}>Selected: {file.name}</p>}
        <label style={{display:"grid",gap:7,fontSize:11,fontWeight:700,marginTop:15,color:"#526979"}}>Submission remarks<textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={3} style={{...field,resize:"vertical"}} placeholder="Add any explanation or comments for ORMD."/></label>
        <button onClick={submit} disabled={busy} style={{marginTop:16,background:"#176f6b",color:"#fff",border:0,borderRadius:8,padding:"12px 18px",fontWeight:800,cursor:busy?"wait":"pointer"}}>{busy?"Submitting…":"Submit data to ORMD"}</button>
        {message&&<p role="status" style={{background:"#eef7f4",padding:12,borderRadius:8,fontSize:12,lineHeight:1.5,color:"#245c4d"}}>{message}</p>}
      </section>
      <section style={{background:"#fff",border:"1px solid #e0e8eb",borderRadius:12,padding:20}}>
        <h2 style={{fontSize:17,margin:"0 0 12px"}}>4. Previous submissions</h2>
        {history.length===0?<p style={{fontSize:12,color:"#71818a"}}>No previous submissions found.</p>:<div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}><thead><tr>{["Period","Type","Uploaded file","Status","Submitted at"].map(h=><th key={h} style={{textAlign:"left",padding:9,background:"#f3f6f8"}}>{h}</th>)}</tr></thead><tbody>{history.map(item=><tr key={String(item.id)}>{[item.period,item.submissionType,item.uploadName||"—",item.status,item.submittedAt?new Date(String(item.submittedAt)).toLocaleString():"—"].map((v,i)=><td key={i} style={{padding:9,borderBottom:"1px solid #edf1f3"}}>{String(v??"—")}</td>)}</tr>)}</tbody></table></div>}
      </section>
      <p style={{fontSize:10,color:"#929fa5",marginTop:14}}>Demonstration system. Do not upload confidential customer or production banking data.</p>
    </div>
  </main>;
}
