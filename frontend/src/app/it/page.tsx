"use client";

import { useEffect, useMemo, useState } from "react";

type Entry = { title: string; component: string; location: string; totalHours: string; remarks: string };
type SavedEntry = Entry & { indicator: string; actual: string; threshold: string; unit: string; riskStatus: string; requiresRca: boolean };
const groups = [
  { title: "IT Application Downtime", items: ["Core Banking System", "SWIFT", "Email"] },
  { title: "IT Infrastructure Downtime", items: ["Overall Data Center Down", "ATM"] },
];
const emptyEntry = (): Entry => ({ title: groups[0].title, component: groups[0].items[0], location: "Branch", totalHours: "", remarks: "" });
const field: React.CSSProperties = { width: "100%", boxSizing: "border-box", padding: "10px 12px", border: "1px solid #d8e3dc", borderRadius: 8, background: "#fff", color: "#183b2a", fontSize: 13 };
const label: React.CSSProperties = { display: "grid", gap: 6, fontSize: 11, fontWeight: 700, color: "#526b5b" };
const card: React.CSSProperties = { background: "#fff", border: "1px solid #e0eae2", borderRadius: 12, padding: 20, marginBottom: 16 };
function classify(value: string) { if (!value.trim() || !Number.isFinite(Number(value)) || Number(value) < 0) return "PENDING"; const mins = Number(value) * 60; return mins < 60 ? "GREEN" : mins <= 120 ? "AMBER" : "RED"; }
const rag: Record<string, React.CSSProperties> = { GREEN: { background: "#e8f5eb", color: "#176b3b" }, AMBER: { background: "#fff4df", color: "#8a6018" }, RED: { background: "#fce9e9", color: "#ad343d" }, PENDING: { background: "#f0f3f1", color: "#66756b" } };
function Pill({ status }: { status: string }) { return <span style={{ ...rag[status], display: "inline-block", borderRadius: 20, padding: "5px 10px", fontSize: 10, fontWeight: 800 }}>{status}</span>; }

export default function ITPortal() {
  const [period, setPeriod] = useState("2083/09");
  const [entries, setEntries] = useState<Entry[]>([emptyEntry()]);
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  async function loadHistory() { const r = await fetch("/api/submissions?department=IT", { cache: "no-store" }); if (r.ok) { const d = await r.json(); setHistory(d.submissions || []); } }
  useEffect(() => { void loadHistory(); }, []);
  function update(index: number, key: keyof Entry, value: string) {
    setEntries(old => old.map((entry, i) => { if (i !== index) return entry; if (key === "title") return { ...entry, title: value, component: groups.find(g => g.title === value)?.items[0] || "" }; return { ...entry, [key]: value }; }));
  }
  const counts = useMemo(() => entries.reduce((a, e) => { const s = classify(e.totalHours); a[s] = (a[s] || 0) + 1; return a; }, {} as Record<string, number>), [entries]);
  async function submit() {
    if (!period.trim()) { setMessage("Enter the reporting period."); return; }
    const filled = entries.filter(e => e.totalHours.trim() || e.remarks.trim());
    if (!filled.length) { setMessage("Enter at least one downtime record."); return; }
    if (filled.some(e => !e.totalHours.trim() || !Number.isFinite(Number(e.totalHours)) || Number(e.totalHours) < 0 || !e.location.trim() || !e.remarks.trim())) { setMessage("Complete the location, valid downtime hours and incident description for every record."); return; }
    setBusy(true); setMessage("");
    try {
      const rows: SavedEntry[] = filled.map(e => { const riskStatus = classify(e.totalHours); return { ...e, indicator: e.component, actual: e.totalHours, threshold: "<1h Green; 1–2h Amber; >2h Red", unit: "hours", riskStatus, requiresRca: riskStatus === "RED" }; });
      const r = await fetch("/api/submissions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ department: "IT", period, notes, submissionType: "IT DOWNTIME KRI", rows }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.error || "Submission failed.");
      setMessage("Submission received by ORMD. " + rows.filter(x => x.riskStatus === "RED").length + " Red trigger(s) flagged for RCA review.");
      setEntries([emptyEntry()]); setNotes(""); await loadHistory();
    } catch (e) { setMessage(e instanceof Error ? e.message : "Unable to submit."); } finally { setBusy(false); }
  }
  return <main style={{ minHeight: "100vh", background: "#f4f8f4", color: "#183b2a", fontFamily: "Inter, Arial, sans-serif", padding: "28px 16px 48px" }}>
    <div style={{ maxWidth: 1080, margin: "0 auto" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 22 }}>
        <div><div style={{ color: "#27834e", fontSize: 10, letterSpacing: 1.4, fontWeight: 800 }}>NABIL BANK · OPERATIONAL RISK</div><h1 style={{ margin: "7px 0 5px", fontSize: 28, letterSpacing: -.6 }}>IT downtime reporting</h1><p style={{ margin: 0, color: "#6b8171", fontSize: 12 }}>Monthly submission of application and infrastructure downtime to ORMD</p></div>
        <a href="/" style={{ color: "#176b3b", textDecoration: "none", background: "#fff", border: "1px solid #dce8de", borderRadius: 8, padding: "10px 13px", fontSize: 12, fontWeight: 700 }}>← All portals</a>
      </header>
      <section style={card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}><div><h2 style={{ fontSize: 15, margin: "0 0 5px" }}>Approved outage tolerance</h2><p style={{ margin: 0, color: "#708276", fontSize: 11 }}>Classification is calculated automatically from the downtime entered.</p></div><span style={{ color: "#668071", fontSize: 10 }}>Time unit: hours</span></div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 10, marginTop: 16 }}>
          {[["GREEN", "Below 60 minutes"], ["AMBER", "60–120 minutes"], ["RED", "Above 120 minutes"]].map(([s, d]) => <div key={s} style={{ padding: 13, borderRadius: 9, background: s === "GREEN" ? "#edf7ef" : s === "AMBER" ? "#fff7e8" : "#fff0f0" }}><Pill status={s}/><div style={{ marginTop: 8, fontSize: 13, fontWeight: 700 }}>{d}</div></div>)}
        </div>
        <p style={{ margin: "13px 0 0", color: "#63776a", fontSize: 11, lineHeight: 1.55 }}>Red requires detailed incident analysis and root cause analysis (RCA). ORMD validates the case and determines whether it should be reported to ORMC.</p>
      </section>
      <section style={card}>
        <h2 style={{ margin: "0 0 14px", fontSize: 15 }}>1. Reporting period</h2>
        <label style={{ ...label, maxWidth: 260 }}>Reporting month<input value={period} onChange={e => setPeriod(e.target.value)} placeholder="e.g. 2083/09" style={field}/></label>
      </section>
      <section style={card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}><div><h2 style={{ margin: "0 0 5px", fontSize: 15 }}>2. Downtime records</h2><p style={{ margin: 0, fontSize: 11, color: "#708276" }}>Enter one row for each affected component and location. Enter 0 where there was no downtime.</p></div><button onClick={() => setEntries(x => [...x, emptyEntry()])} style={{ border: "1px solid #cbdccf", background: "#f7fbf7", color: "#176b3b", borderRadius: 8, padding: "9px 12px", fontWeight: 700, cursor: "pointer" }}>+ Add record</button></div>
        <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
          {entries.map((e, i) => { const status = classify(e.totalHours); const options = groups.find(g => g.title === e.title)?.items || []; return <article key={i} style={{ border: "1px solid #e5ede6", borderRadius: 10, padding: 15, background: "#fcfefc" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}><b style={{ fontSize: 12 }}>Record {i + 1}</b><Pill status={status}/></div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(175px,1fr))", gap: 11 }}>
              <label style={label}>KRI title<select value={e.title} onChange={x => update(i, "title", x.target.value)} style={field}>{groups.map(g => <option key={g.title}>{g.title}</option>)}</select></label>
              <label style={label}>IT component<select value={e.component} onChange={x => update(i, "component", x.target.value)} style={field}>{options.map(v => <option key={v}>{v}</option>)}</select></label>
              <label style={label}>Location type<select value={e.location} onChange={x => update(i, "location", x.target.value)} style={field}><option>Branch</option><option>Off-site</option></select></label>
              <label style={label}>Total downtime (hours)<input type="number" min="0" step="0.01" value={e.totalHours} onChange={x => update(i, "totalHours", x.target.value)} placeholder="e.g. 2.5" style={field}/></label>
            </div>
            <label style={{ ...label, marginTop: 12 }}>Incident description / remarks<textarea rows={2} value={e.remarks} onChange={x => update(i, "remarks", x.target.value)} placeholder="Cause, service impact, affected transactions and recovery details" style={{ ...field, resize: "vertical" }}/></label>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginTop: 9, fontSize: 10, color: "#718276" }}><span>Calculated downtime: {e.totalHours.trim() && Number(e.totalHours) >= 0 ? (Number(e.totalHours) * 60).toFixed(0) + " minutes" : "Not entered"}</span>{status === "RED" && <b style={{ color: "#ad343d" }}>RCA required · ORMD review</b>}</div>
            {entries.length > 1 && <button onClick={() => setEntries(x => x.filter((_, j) => j !== i))} style={{ marginTop: 10, border: 0, background: "#fff0f0", color: "#a43d42", padding: "7px 10px", borderRadius: 7, cursor: "pointer", fontSize: 11 }}>Remove record</button>}
          </article>; })}
        </div>
        <label style={{ ...label, marginTop: 15 }}>Additional submission remarks (optional)<textarea rows={2} value={notes} onChange={e => setNotes(e.target.value)} style={{ ...field, resize: "vertical" }}/></label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 13 }}>{["GREEN", "AMBER", "RED"].map(s => <span key={s} style={{ fontSize: 11, color: "#5d7163" }}>{s}: <b>{counts[s] || 0}</b></span>)}</div>
        <button onClick={submit} disabled={busy} style={{ marginTop: 16, background: "#075b35", color: "#fff", border: 0, borderRadius: 8, padding: "12px 18px", fontWeight: 800, cursor: busy ? "wait" : "pointer" }}>{busy ? "Submitting…" : "Submit to ORMD"}</button>
        {message && <p role="status" style={{ background: "#edf7ef", color: "#245d39", border: "1px solid #d3e8d8", padding: 12, borderRadius: 8, fontSize: 12, lineHeight: 1.5 }}>{message}</p>}
      </section>
      <section style={card}>
        <h2 style={{ margin: "0 0 13px", fontSize: 15 }}>3. Submission history</h2>
        {!history.length ? <p style={{ color: "#708276", fontSize: 12 }}>No previous IT submissions.</p> : <div style={{ overflowX: "auto" }}><table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}><thead><tr>{["Period", "Records", "Status", "Submitted at"].map(x => <th key={x} style={{ padding: 10, background: "#f3f8f3", textAlign: "left", color: "#5c7463" }}>{x}</th>)}</tr></thead><tbody>{history.map(x => <tr key={x.id}>{[x.period, x.rows?.length || 0, x.status, x.submittedAt ? new Date(x.submittedAt).toLocaleString() : "—"].map((v, j) => <td key={j} style={{ padding: 10, borderBottom: "1px solid #edf2ed" }}>{v}</td>)}</tr>)}</tbody></table></div>}
      </section>
      <p style={{ color: "#87968a", fontSize: 10 }}>Demonstration portal. Use synthetic data only. Submitted records are shared with the ORMD Admin dashboard.</p>
    </div>
  </main>;
}
