"use client";

import { FormEvent, useEffect, useState } from "react";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/auth/session").then(async response => {
      if (!response.ok) return;
      const session = await response.json();
      const destination = session.role === "admin" ? "/dashboard" : session.role === "Finance & Planning" ? "/finance-planning" : "/department-portal";
      window.location.replace(destination);
    }).catch(() => undefined);
  }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setLoading(true);
    try {
      const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to sign in.");
      window.location.assign(result.redirectTo);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
      setLoading(false);
    }
  }

  return (
    <main style={{minHeight:"100vh",background:"#f3f6f8",display:"grid",placeItems:"center",padding:24,fontFamily:"Arial,sans-serif",color:"#183548"}}>
      <section style={{width:"min(100%,520px)",background:"#fff",border:"1px solid #dfe7eb",borderRadius:18,overflow:"hidden",boxShadow:"0 18px 55px #17394b12"}}>
        <header style={{background:"#123b50",color:"#fff",padding:"28px 34px"}}>
          <div style={{fontSize:12,letterSpacing:2,opacity:.8}}>NABIL BANK · OPERATIONAL RISK MANAGEMENT</div>
          <h1 style={{fontSize:27,margin:"12px 0 6px"}}>KRI Management System</h1>
          <p style={{margin:0,fontSize:13,opacity:.85}}>Demo access · Role-based workspace</p>
        </header>
        <form onSubmit={signIn} style={{padding:30}}>
          <h2 style={{fontSize:20,margin:"0 0 7px"}}>Sign in</h2>
          <p style={{color:"#637784",fontSize:13,lineHeight:1.6,margin:"0 0 20px"}}>Use the demo account assigned to your role. ORMD Admin has consolidated monitoring access; HO users can access only their own department workspace.</p>
          <label style={{display:"grid",gap:7,fontSize:13,fontWeight:700,marginBottom:15}}>Username
            <input autoComplete="username" value={username} onChange={e=>setUsername(e.target.value)} required style={fieldStyle}/>
          </label>
          <label style={{display:"grid",gap:7,fontSize:13,fontWeight:700,marginBottom:18}}>Password
            <input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required style={fieldStyle}/>
          </label>
          {error && <p role="alert" style={{background:"#fff1f0",color:"#a12b24",padding:11,borderRadius:8,fontSize:12,lineHeight:1.5}}>{error}</p>}
          <button type="submit" disabled={loading} style={{width:"100%",background:"#176f6b",color:"#fff",border:0,borderRadius:8,padding:13,fontWeight:800,cursor:loading?"wait":"pointer",opacity: loading ? 0.7 : 1}}>{loading?"Signing in…":"Sign in to KRI System"}</button>
          <div style={{marginTop:18,padding:12,borderRadius:8,background:"#fff8e8",color:"#76571c",fontSize:11,lineHeight:1.6}}>
            <b>Demonstration environment only.</b> This is not Bank Microsoft Entra ID SSO and must not be used for production or real confidential data. Login requires deployment environment variables to be configured.
          </div>
        </form>
      </section>
    </main>
  );
}
const fieldStyle = { width:"100%",boxSizing:"border-box" as const,border:"1px solid #cbd5e1",borderRadius:8,padding:"12px",fontSize:14,color:"#183548",background:"#fff" };
