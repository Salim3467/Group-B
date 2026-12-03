"use client";

export default function OrmdAdminDashboard() {
  const metrics = [
    {label:"Submissions received",value:"0",note:"No reporting data loaded"},
    {label:"Pending ORMD review",value:"0",note:"Awaiting validation"},
    {label:"Overdue follow-ups",value:"0",note:"No open overdue items"},
    {label:"Risk / regulatory breaches",value:"0",note:"No actuals assessed"},
  ];
  const actions = [
    ["00","Email requests & follow-up","Issue KRI requests, reminders, overdue escalation and record ORMD follow-up.","/ormd-communications"],
    ["01","Collection management","Issue monthly requests and track department submissions.","/kri-workspace"],
    ["02","Review & follow-up","Review returns, raise clarifications and track corrective responses.","/kri-workspace"],
    ["03","KRI inventory & thresholds","Maintain approved appetite, tolerance and escalation limits.","/kri-workspace"],
    ["04","Finance & Planning","Review regulatory parameter uploads and assess tolerance / regulatory breaches.","/finance-planning"],
    ["05","Risk reports","Generate consolidated operational risk analysis and PDF reports.","/kri-report"],
  ];
  return <main style={{minHeight:"100vh",background:"#f4f7f8",color:"#183548",fontFamily:"Arial,sans-serif",padding:26}}>
    <div style={{maxWidth:1200,margin:"0 auto"}}>
      <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:16,flexWrap:"wrap",marginBottom:24}}>
        <div><a href="/" style={{fontSize:11,fontWeight:800,letterSpacing:1,color:"#168078",textDecoration:"none"}}>NABIL BANK · ORMD</a><h1 style={{fontSize:27,margin:"8px 0 4px"}}>Operational Risk Dashboard</h1><p style={{margin:0,color:"#6b7e88",fontSize:13}}>Admin overview · Consolidated KRI and regulatory monitoring</p></div>
        <div style={{display:"flex",alignItems:"center",gap:10}}><div style={{background:"#eaf3f1",color:"#176f68",borderRadius:20,padding:"9px 13px",fontSize:11,fontWeight:800}}>ORMD ADMIN WORKSPACE · DEMO</div><button onClick={async()=>{await fetch("/api/auth/logout",{method:"POST"});window.location.assign("/");}} style={{border:"1px solid #d6e1e5",background:"#fff",borderRadius:8,padding:"9px 12px",cursor:"pointer",fontWeight:700,color:"#345"}}>Logout</button></div>
      </header>
      <section style={{background:"#fff",border:"1px solid #e0e8eb",borderRadius:12,padding:18,marginBottom:18}}>
        <div style={{fontSize:11,fontWeight:800,letterSpacing:1,color:"#168078"}}>CURRENT REPORTING POSITION</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:12,marginTop:14}}>
          {metrics.map(m=><article key={m.label} style={{padding:15,border:"1px solid #e6edef",borderRadius:9}}><div style={{fontSize:11,color:"#6b7e88",fontWeight:700}}>{m.label}</div><div style={{fontSize:30,fontWeight:800,margin:"8px 0 3px"}}>{m.value}</div><div style={{fontSize:11,color:"#89969d"}}>{m.note}</div></article>)}
        </div>
        <p style={{fontSize:11,color:"#8b989e",margin:"14px 0 0"}}>Figures are intentionally zeroed. No synthetic submissions, KRI actuals, status counts or unapproved thresholds are preloaded.</p>
      </section>
      <section style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:13}}>
        {actions.map(([n,title,desc,href])=><a key={n} href={href} style={{display:"block",textDecoration:"none",color:"inherit",background:"#fff",border:"1px solid #e0e8eb",borderRadius:11,padding:18}}>
          <div style={{fontSize:11,fontWeight:800,color:"#168078"}}>{n}</div><h2 style={{fontSize:16,margin:"9px 0 6px"}}>{title}</h2><p style={{fontSize:12,lineHeight:1.6,color:"#6b7e88",margin:0}}>{desc}</p><div style={{fontSize:12,fontWeight:800,color:"#176f68",marginTop:15}}>Open module →</div>
        </a>)}
      </section>
      <section style={{background:"#fff",border:"1px solid #e0e8eb",borderRadius:11,padding:18,marginTop:18}}>
        <h2 style={{fontSize:15,margin:"0 0 10px"}}>Finance & Planning – threshold assessment</h2>
        <p style={{fontSize:12,color:"#6b7e88",lineHeight:1.6,margin:0}}>Each uploaded parameter will be assessed against both its approved internal tolerance threshold and the applicable regulatory limit. The system will distinguish an internal tolerance breach from a regulatory breach. Assessment remains pending where actual values, direction or approved thresholds are missing.</p>
      </section>
      <footer style={{fontSize:10,color:"#98a3a8",marginTop:20}}>Prototype dashboard · Microsoft Entra ID SSO and server-side access controls require Bank IT configuration before production use.</footer>
    </div>
  </main>;
}
