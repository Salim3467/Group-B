"use client";

import { FormEvent, useEffect, useState } from "react";

type LoginCategory = "ho" | "admin";
const departments = ["IT", "HR", "Digital Banking", "Finance & Planning"];

export default function LoginPage() {
  const [category,setCategory]=useState<LoginCategory>("ho");
  const [department,setDepartment]=useState("IT");
  const [username,setUsername]=useState("");
  const [password,setPassword]=useState("");
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(false);

  useEffect(()=>{
    fetch("/api/auth/session").then(async response=>{
      if(!response.ok)return;
      const session=await response.json();
      const destination=session.role==="admin"?"/dashboard":session.role==="Finance & Planning"?"/finance-planning":"/department-portal";
      window.location.replace(destination);
    }).catch(()=>undefined);
  },[]);

  async function signIn(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setError("");setLoading(true);
    try{
      const response=await fetch("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username,password,loginCategory:category,department:category==="ho"?department:undefined})});
      const result=await response.json();
      if(!response.ok)throw new Error(result.error||"Unable to sign in.");
      window.location.assign(result.redirectTo);
    }catch(err){setError(err instanceof Error?err.message:"Unable to sign in.");setLoading(false);}
  }

  const field:React.CSSProperties={width:"100%",boxSizing:"border-box",border:"1px solid #cbd5e1",borderRadius:8,padding:12,fontSize:14,color:"#183548",background:"#fff"};
  const tab=(value:LoginCategory,label:string,icon:string)=><button type="button" onClick={()=>{setCategory(value);setError("");}} style={{flex:1,padding:"14px 10px",borderRadius:9,border:category===value?"2px solid #176f6b":"1px solid #dce5e9",background:category===value?"#edf7f5":"#fff",color:"#183548",fontWeight:800,cursor:"pointer",display:"grid",justifyItems:"center",gap:6}}><span style={{fontSize:21}}>{icon}</span><span>{label}</span></button>;

  return <main style={{minHeight:"100vh",background:"#f3f6f8",display:"grid",placeItems:"center",padding:24,fontFamily:"Arial,sans-serif",color:"#183548"}}>
    <section style={{width:"min(100%,540px)",background:"#fff",border:"1px solid #dfe7eb",borderRadius:18,overflow:"hidden",boxShadow:"0 18px 55px #17394b12"}}>
      <header style={{background:"#123b50",color:"#fff",padding:"28px 34px"}}>
        <div style={{fontSize:12,letterSpacing:2,opacity:.8}}>NABIL BANK · OPERATIONAL RISK MANAGEMENT</div>
        <h1 style={{fontSize:27,margin:"12px 0 6px"}}>KRI Management System</h1>
        <p style={{margin:0,fontSize:13,opacity:.85}}>Select your login category to continue</p>
      </header>
      <form onSubmit={signIn} style={{padding:30}}>
        <h2 style={{fontSize:18,margin:"0 0 13px"}}>Login as</h2>
        <div style={{display:"flex",gap:10,marginBottom:22}}>{tab("ho","HO Units","🏢")}{tab("admin","ORMD Admin","🛡️")}</div>
        {category==="ho"&&<label style={{display:"grid",gap:7,fontSize:13,fontWeight:700,marginBottom:16}}>Select HO Unit / Department
          <select value={department} onChange={e=>setDepartment(e.target.value)} style={field}>{departments.map(item=><option key={item} value={item}>{item}</option>)}</select>
        </label>}
        <label style={{display:"grid",gap:7,fontSize:13,fontWeight:700,marginBottom:15}}>Username
          <input autoComplete="username" value={username} onChange={e=>setUsername(e.target.value)} required style={field}/>
        </label>
        <label style={{display:"grid",gap:7,fontSize:13,fontWeight:700,marginBottom:18}}>Password
          <input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required style={field}/>
        </label>
        {error&&<p role="alert" style={{background:"#fff1f0",color:"#a12b24",padding:11,borderRadius:8,fontSize:12,lineHeight:1.5}}>{error}</p>}
        <button type="submit" disabled={loading} style={{width:"100%",background:"#176f6b",color:"#fff",border:0,borderRadius:8,padding:13,fontWeight:800,cursor:loading?"wait":"pointer",opacity:loading?.7:1}}>{loading?"Signing in…":category==="admin"?"Sign in to ORMD Admin":"Sign in to HO Unit Portal"}</button>
        <div style={{marginTop:18,padding:12,borderRadius:8,background:"#fff8e8",color:"#76571c",fontSize:11,lineHeight:1.6}}><b>Demonstration environment only.</b> This is not Bank Microsoft Entra ID SSO and must not be used for production or real confidential data. Login requires deployment environment variables to be configured.</div>
      </form>
    </section>
  </main>;
}
