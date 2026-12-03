"use client";

import { useEffect, useMemo, useState } from "react";

type Submission = {
  id:string;department:string;submittedBy:string;period:string;submissionType:string;notes?:string;
  rows?:{indicator:string;actual:string;threshold:string;unit:string;remarks:string;title?:string;component?:string;location?:string;totalHours?:string;riskStatus?:string;requiresRca?:boolean}[];
  uploadName?:string;uploadRows?:string[][];summary?:Record<string,unknown>;
  status:string;submittedAt:string;
};
const cell:React.CSSProperties={padding:"10px 9px",borderBottom:"1px solid #edf1f3",textAlign:"left",verticalAlign:"top"};
export default function OrmdAdminDashboard() {
  const [submissions,setSubmissions]=useState<Submission[]>([]);
  const [selected,setSelected]=useState<Submission|null>(null);
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(true);
  const [filter,setFilter]=useState("All departments");
  async function refresh(){
    setLoading(true);setError("");
    try{const response=await fetch("/api/submissions",{cache:"no-store"});const data=await response.json();if(!response.ok)throw new Error(data.error||"Unable to load submissions.");setSubmissions(data.submissions||[]);}
    catch(e){setError(e instanceof Error?e.message:"Unable to load central submissions.");}
    finally{setLoading(false);}
  }
  useEffect(()=>{void refresh();const timer=window.setInterval(()=>{void refresh();},15000);const onFocus=()=>{void refresh();};window.addEventListener("focus",onFocus);return()=>{window.clearInterval(timer);window.removeEventListener("focus",onFocus);};},[]);
  const departments=useMemo(()=>["All departments",...Array.from(new Set(submissions.map(item=>item.department))).sort()], [submissions]);
  const visible=filter==="All departments"?submissions:submissions.filter(item=>item.department===filter);
  const finance= submissions.filter(item=>item.submissionType.includes("FINANCE"));
  const regulatoryBreaches=finance.reduce((sum,item)=>sum+Number((item.summary as any)?.regulatory_breaches||0),0);
  const toleranceBreaches=finance.reduce((sum,item)=>sum+Number((item.summary as any)?.tolerance_breaches||0),0);
  const actions = [
    ["01","Email requests & follow-up","Issue KRI requests, reminders, overdue escalation and record ORMD follow-up.","/ormd-communications"],
    ["02","Collection management","Issue reporting requests and track submission cycles.","/kri-workspace"],
    ["03","KRI inventory & thresholds","Maintain approved appetite, tolerance and escalation limits.","/kri-workspace"],
    ["04","Risk reports","Generate consolidated operational risk analysis and PDF reports.","/kri-report"],
  ];
  return <main style={{minHeight:"100vh",background:"#f4f7f8",color:"#183548",fontFamily:"Arial,sans-serif",padding:26}}>
    <div style={{maxWidth:1250,margin:"0 auto"}}>
      <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:16,flexWrap:"wrap",marginBottom:22}}>
        <div><a href="/" style={{fontSize:11,fontWeight:800,letterSpacing:1,color:"#168078",textDecoration:"none"}}>NABIL BANK · ORMD</a><h1 style={{fontSize:27,margin:"8px 0 4px"}}>Operational Risk Dashboard</h1><p style={{margin:0,color:"#6b7e88",fontSize:13}}>Consolidated departmental KRI and regulatory submissions</p></div>
        <div style={{display:"flex",alignItems:"center",gap:10}}><div style={{background:"#eaf3f1",color:"#176f68",borderRadius:20,padding:"9px 13px",fontSize:11,fontWeight:800}}>OPEN DEMO ADMIN PORTAL</div><a href="/" style={{border:"1px solid #d6e1e5",background:"#fff",borderRadius:8,padding:"9px 12px",textDecoration:"none",fontWeight:700,color:"#345"}}>All portals</a></div>
      </header>
      <section style={{background:"#fff",border:"1px solid #e0e8eb",borderRadius:12,padding:18,marginBottom:18}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap"}}><b style={{fontSize:11,letterSpacing:1,color:"#168078"}}>LIVE SUBMISSION POSITION</b><button onClick={()=>void refresh()} style={{border:"1px solid #d5e0e6",background:"#fff",borderRadius:7,padding:"8px 12px",fontSize:11,fontWeight:700,cursor:"pointer"}}>Refresh submissions</button></div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:12,marginTop:14}}>
          {[
            ["Submissions received",submissions.length],
            ["Departments reporting",new Set(submissions.map(x=>x.department)).size],
            ["Finance regulatory breaches",regulatoryBreaches],
            ["Internal tolerance breaches",toleranceBreaches],
          ].map(([label,value])=><article key={String(label)} style={{padding:15,border:"1px solid #e6edef",borderRadius:9}}><div style={{fontSize:11,color:"#6b7e88",fontWeight:700}}>{label}</div><div style={{fontSize:30,fontWeight:800,margin:"8px 0 3px"}}>{value}</div></article>)}
        </div>
        {error&&<p role="alert" style={{background:"#fff1f0",color:"#9b3029",padding:12,borderRadius:8,fontSize:12,lineHeight:1.6}}>{error}<br/>Configure UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in Vercel to enable shared central storage.</p>}
        {loading&&<p style={{fontSize:12,color:"#71818a"}}>Loading submissions…</p>}
      </section>
      <section style={{background:"#fff",border:"1px solid #e0e8eb",borderRadius:12,padding:18,marginBottom:18}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap",marginBottom:12}}><h2 style={{fontSize:17,margin:0}}>Departmental submissions</h2><select value={filter} onChange={e=>setFilter(e.target.value)} style={{padding:9,border:"1px solid #d5e0e6",borderRadius:7,fontSize:12}}>{departments.map(d=><option key={d}>{d}</option>)}</select></div>
        {visible.length===0?<p style={{fontSize:12,color:"#71818a"}}>No submissions have been received yet.</p>:<div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",fontSize:12,minWidth:800}}><thead><tr>{["Department","Reporting period","Submission type","Uploaded file","Submitted by","Status","Submitted at","Details"].map(h=><th key={h} style={{...cell,background:"#f3f6f8",fontWeight:800,whiteSpace:"nowrap"}}>{h}</th>)}</tr></thead><tbody>{visible.map(item=><tr key={item.id}><td style={cell}><b>{item.department}</b></td><td style={cell}>{item.period}</td><td style={cell}>{item.submissionType}</td><td style={cell}>{item.uploadName||"—"}</td><td style={cell}>{item.submittedBy}</td><td style={cell}><b style={{color:"#176f68"}}>{item.status}</b></td><td style={cell}>{new Date(item.submittedAt).toLocaleString()}</td><td style={cell}><button onClick={()=>setSelected(item)} style={{border:0,background:"#eaf3f1",color:"#176f68",borderRadius:6,padding:"7px 10px",fontWeight:800,cursor:"pointer"}}>View data</button></td></tr>)}</tbody></table></div>}
      </section>
      {selected&&<section style={{background:"#fff",border:"1px solid #b8d4d0",borderRadius:12,padding:18,marginBottom:18}}>
        <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center"}}><div><h2 style={{fontSize:17,margin:"0 0 5px"}}>{selected.department} · {selected.period}</h2><p style={{fontSize:11,color:"#71818a",margin:0}}>Submitted by {selected.submittedBy} · {selected.submissionType}</p></div><div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{selected.department==="IT"&&<a href={`/api/submissions/report?department=IT&period=${encodeURIComponent(selected.period)}`} style={{background:"#176f6b",color:"#fff",borderRadius:7,padding:"8px 11px",textDecoration:"none",fontSize:11,fontWeight:800}}>Download ORMD analysis PDF</a>}<button onClick={()=>setSelected(null)} style={{border:"1px solid #d5e0e6",background:"#fff",borderRadius:7,padding:"8px 11px",cursor:"pointer"}}>Close</button></div></div>
        {selected.notes&&<p style={{fontSize:12,background:"#f5f8f9",padding:10,borderRadius:7}}><b>Remarks:</b> {selected.notes}</p>}{selected.department==="IT"&&selected.rows&&<div style={{marginTop:12,background:"#fff7e6",border:"1px solid #f0dfb5",padding:12,borderRadius:8,fontSize:12,lineHeight:1.6}}><b>ORMD review instruction:</b> Review each Amber entry for preventive action. Every Red entry requires detailed incident analysis and root cause analysis (RCA), with corrective/preventive action tracking and consideration for ORMC reporting. This portal flags the trigger; ORMD determines and records the escalation decision.</div>}
        {selected.rows&&selected.rows.length>0&&<div style={{overflowX:"auto",marginTop:12}}><h3 style={{fontSize:13}}>Entered KRI data</h3><table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}><thead><tr>{["KRI title","Component","Location","Total hours","RAG","RCA / ORMC trigger","Remarks"].map(h=><th key={h} style={{...cell,background:"#f3f6f8"}}>{h}</th>)}</tr></thead><tbody>{selected.rows.map((r,i)=><tr key={i}>{[r.title||r.indicator,r.component||r.indicator,r.location||"—",r.totalHours?`${r.totalHours} hours`:`${r.actual} ${r.unit}`,r.riskStatus||"Pending",r.requiresRca?"RCA required · ORMC review":"Routine ORMD monitoring",r.remarks].map((v,j)=><td key={j} style={{...cell,color:j===4&&v==="RED"?"#a32620":j===4&&v==="AMBER"?"#8a5b00":undefined,fontWeight:j===4||j===5?700:400}}>{v||"—"}</td>)}</tr>)}</tbody></table></div>}
        {selected.summary&&<div style={{marginTop:12}}><h3 style={{fontSize:13}}>Uploaded workbook assessment</h3><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:8}}>{Object.entries(selected.summary).filter(([key,value])=>typeof value!=="object"&&value!==null).map(([key,value])=><div key={key} style={{background:"#f5f8f9",borderRadius:7,padding:10}}><div style={{fontSize:10,color:"#71818a"}}>{key.replaceAll("_"," ")}</div><b style={{fontSize:15}}>{String(value)}</b></div>)}</div><details style={{marginTop:12}}><summary style={{cursor:"pointer",fontSize:12,fontWeight:700}}>View complete uploaded dataset</summary><pre style={{whiteSpace:"pre-wrap",overflowX:"auto",background:"#f5f8f9",padding:12,borderRadius:8,fontSize:10,maxHeight:450}}>{JSON.stringify(selected.summary,null,2)}</pre></details></div>}
        {selected.uploadRows&&selected.uploadRows.length>0&&<details style={{marginTop:12}} open><summary style={{cursor:"pointer",fontSize:12,fontWeight:700}}>Uploaded workbook rows ({selected.uploadRows.length})</summary><div style={{overflowX:"auto",maxHeight:420}}><table style={{borderCollapse:"collapse",fontSize:11}}><tbody>{selected.uploadRows.map((row,i)=><tr key={i}>{row.map((value,j)=><td key={j} style={{...cell,whiteSpace:"nowrap"}}>{value}</td>)}</tr>)}</tbody></table></div></details>}
      </section>}
      <section style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(250px,1fr))",gap:13}}>
        {actions.map(([n,title,desc,href])=><a key={n} href={href} style={{display:"block",textDecoration:"none",color:"inherit",background:"#fff",border:"1px solid #e0e8eb",borderRadius:11,padding:18}}><div style={{fontSize:11,fontWeight:800,color:"#168078"}}>{n}</div><h2 style={{fontSize:16,margin:"9px 0 6px"}}>{title}</h2><p style={{fontSize:12,lineHeight:1.6,color:"#6b7e88",margin:0}}>{desc}</p><div style={{fontSize:12,fontWeight:800,color:"#176f68",marginTop:15}}>Open module →</div></a>)}
      </section>
      <footer style={{fontSize:10,color:"#98a3a8",marginTop:20}}>Public demo portal: anyone with this URL can view submissions. Use synthetic data only. Production use requires Bank-approved identity, access controls, database and security safeguards.</footer>
    </div>
  </main>;
}
