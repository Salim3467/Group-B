"use client";

import { useState } from "react";

export default function LoginPage() {
  const [portal, setPortal] = useState<"admin" | "ho" | null>(null);
  return (
    <main style={{minHeight:"100vh",background:"#f3f6f8",display:"grid",placeItems:"center",padding:24,fontFamily:"Arial,sans-serif",color:"#183548"}}>
      <section style={{width:"min(100%,900px)",background:"#fff",border:"1px solid #dfe7eb",borderRadius:18,overflow:"hidden",boxShadow:"0 18px 55px #17394b12"}}>
        <header style={{background:"#123b50",color:"#fff",padding:"28px 34px"}}>
          <div style={{fontSize:12,letterSpacing:2,opacity:.8}}>NABIL BANK · OPERATIONAL RISK MANAGEMENT</div>
          <h1 style={{fontSize:28,margin:"12px 0 6px"}}>KRI Management System</h1>
          <p style={{margin:0,fontSize:14,opacity:.85}}>Secure access to Key Risk Indicator reporting and monitoring</p>
        </header>
        <div style={{padding:34}}>
          <h2 style={{fontSize:20,margin:"0 0 8px"}}>Sign in to your workspace</h2>
          <p style={{color:"#637784",fontSize:13,lineHeight:1.6,margin:"0 0 22px"}}>Choose your access portal. Authentication is intended to use the Bank’s Microsoft Entra ID (Active Directory) single sign-on.</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))",gap:14}}>
            <button onClick={()=>setPortal("admin")} style={{textAlign:"left",border:portal==="admin"?"2px solid #168078":"1px solid #dce5e9",background:portal==="admin"?"#f1faf8":"#fff",borderRadius:12,padding:20,cursor:"pointer",color:"#183548"}}>
              <div style={{fontSize:11,fontWeight:800,letterSpacing:1,color:"#168078"}}>PORTAL 01</div><h3 style={{fontSize:17,margin:"10px 0 5px"}}>ORMD Admin / Owner</h3><p style={{fontSize:12,color:"#637784",lineHeight:1.5,margin:0}}>Consolidated monitoring, collection cycles, follow-ups, approvals and reports.</p>
            </button>
            <button onClick={()=>setPortal("ho")} style={{textAlign:"left",border:portal==="ho"?"2px solid #168078":"1px solid #dce5e9",background:portal==="ho"?"#f1faf8":"#fff",borderRadius:12,padding:20,cursor:"pointer",color:"#183548"}}>
              <div style={{fontSize:11,fontWeight:800,letterSpacing:1,color:"#168078"}}>PORTAL 02</div><h3 style={{fontSize:17,margin:"10px 0 5px"}}>Head Office Units</h3><p style={{fontSize:12,color:"#637784",lineHeight:1.5,margin:0}}>Department-specific KRI templates, submissions and ORMD clarification responses.</p>
            </button>
          </div>
          {portal && <div style={{marginTop:20,padding:16,borderRadius:10,background:"#fff8e8",border:"1px solid #f0dfb8",fontSize:12,lineHeight:1.6,color:"#72541b"}}>
            <b>{portal==="admin"?"ORMD Admin / Owner":"HO Units"} selected.</b> Microsoft Entra ID SSO has not yet been connected to the Bank tenant. Access will remain unavailable until Bank IT completes the application registration, redirect URI and authorized group/department mapping. This prototype selection does not authenticate or grant access.
          </div>}
          <div style={{marginTop:24,borderTop:"1px solid #edf1f3",paddingTop:16,fontSize:11,color:"#87959d"}}>Prototype sign-in screen · Production access requires Bank-approved SSO and server-side role enforcement.</div>
          <div style={{marginTop:14,fontSize:12,color:"#637784"}}>
            Communications workflow preview: <a href="/ormd-communications" style={{color:"#168078",fontWeight:700}}>Open email & follow-up prototype</a>.
            <div style={{marginTop:5,fontSize:11}}>Demo only. This route is not protected by authentication and does not send real emails.</div>
          </div>
        </div>
      </section>
    </main>
  );
}
