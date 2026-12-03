"use client";

import { useEffect, useMemo, useState } from "react";

type ITEntry = { title: string; component: string; location: string; totalHours: string; remarks: string };
type SavedEntry = ITEntry & { indicator: string; actual: string; threshold: string; unit: string; riskStatus: string; requiresRca: boolean };

const components = [
  { title: "IT Application Downtime", items: ["Core Banking System", "SWIFT", "Email"] },
  { title: "IT Infrastructure Downtime", items: ["Overall Data Center Down", "ATM"] },
];
const blank = (): ITEntry => ({ title: "IT Application Downtime", component: "Core Banking System", location: "Branch", totalHours: "", remarks: "" });
const input: React.CSSProperties = { width: "100%", boxSizing: "border-box", padding: "10px 11px", border: "1px solid #d5e0e6", borderRadius: 7, fontSize: 13, color: "#183548", background: "#fff" };
const label: React.CSSProperties = { display: "grid", gap: 6, fontSize: 11, color: "#526979", fontWeight: 800 };

function classify(hoursText: string) {
  const hours = Number(hoursText);
  if (hoursText.trim() === "" || !Number.isFinite(hours) || hours < 0) return "NOT REPORTED";
  const minutes = hours * 60;
  return minutes < 60 ? "GREEN" : minutes <= 120 ? "AMBER" : "RED";
}

export default function ITPortal() {
  const [period, setPeriod] = useState("2083/09");
  const [entries, setEntries] = useState<ITEntry[]>([blank()]);
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<any[]>([]);

  async function loadHistory() {
    const response = await fetch("/api/submissions?department=IT", { cache: "no-store" });
    if (response.ok) { const data = await response.json(); setHistory(data.submissions || []); }
  }
  useEffect(() => { void loadHistory(); }, []);

  function update(index: number, key: keyof ITEntry, value: string) {
    setEntries(old => old.map((entry, i) => {
      if (i !== index) return entry;
      if (key === "title") {
        const nextItems = components.find(group => group.title === value)?.items || [];
        return { ...entry, title: value, component: nextItems[0] };
      }
      return { ...entry, [key]: value };
    }));
  }
  const counts = useMemo(() => entries.reduce((acc, entry) => {
    const status = classify(entry.totalHours);
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>), [entries]);

  async function submit() {
    if (!period.trim()) { setMessage("Enter the reporting period."); return; }
    const filled = entries.filter(e => e.totalHours.trim() !== "" || e.remarks.trim() !== "");
    if (!filled.length) { setMessage("Enter at least one IT downtime record."); return; }
    if (filled.some(e => !e.totalHours.trim() || !Number.isFinite(Number(e.totalHours)) || Number(e.totalHours) < 0 || !e.location.trim() || !e.remarks.trim())) {
      setMessage("Complete location, valid downtime hours and incident description for each record."); return;
    }
    setBusy(true); setMessage("");
    try {
      const rows: SavedEntry[] = filled.map(e => {
        const riskStatus = classify(e.totalHours);
        return {
          ...e, indicator: e.component, actual: e.totalHours, threshold: "<1h Green; 1–2h Amber; >2h Red",
          unit: "hours", riskStatus, requiresRca: riskStatus === "RED",
        };
      });
      const response = await fetch("/api/submissions", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ department: "IT", period, notes, submissionType: "IT DOWNTIME KRI", rows }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to submit IT data.");
      setMessage("IT records submitted to central ORMD Admin. " + rows.filter(r => r.riskStatus === "RED").length + " Red trigger(s) flagged for detailed analysis and RCA.");
      setEntries([blank()]); setNotes(""); await loadHistory();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Submission failed."); }
    finally { setBusy(false); }
  }

  return <main style={{ minHeight: "100vh", background: "#f3f6f8", color: "#183548", fontFamily: "Arial,sans-serif", padding: 25 }}>
    <div style={{ maxWidth: 1180, margin: "0 auto" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 15, flexWrap: "wrap", marginBottom: 22 }}>
        <div><div style={{ fontSize: 11, letterSpacing: 1.5, color: "#168078", fontWeight: 800 }}>NABIL BANK · KRI MONITORING</div><h1 style={{ fontSize: 28, margin: "8px 0 5px" }}>IT – Downtime Data Submission Portal</h1><p style={{ margin: 0, color: "#6b7e88", fontSize: 12 }}>Monthly IT application and infrastructure downtime reporting for ORMD review</p></div>
        <a href="/" style={{ background: "#fff", border: "1px solid #d6e1e5", borderRadius: 8, padding: "10px 14px", fontWeight: 700, textDecoration: "none", color: "#183548" }}>Portal selection</a>
      </header>
      <section style={{ background: "#fff", border: "1px solid #e0e8eb", borderRadius: 12, padding: 19, marginBottom: 17 }}>
        <h2 style={{ fontSize: 16, margin: "0 0 13px" }}>Approved system outage tolerance</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 9 }}>
          {[["GREEN","Below 60 minutes"],["AMBER","60–120 minutes"],["RED","Above 120 minutes"]].map(([name,desc]) => <div key={name} style={{ background: name === "GREEN" ? "#edf7ef" : name === "AMBER" ? "#fff7e6" : "#fff0ef", borderRadius: 8, padding: 12 }}><b style={{ fontSize: 11 }}>{name}</b><div style={{ fontSize: 13, marginTop: 5 }}>{desc}</div></div>)}
        </div>
        <p style={{ fontSize: 11, color: "#667984", lineHeight: 1.5, marginBottom: 0 }}>The system converts reported hours into minutes for classification. Red is a mandatory detailed-analysis and root-cause-analysis trigger for ORMD review and ORMC reporting.</p>
      </section>
      <section style={{ background: "#fff", border: "1px solid #e0e8eb", borderRadius: 12, padding: 19, marginBottom: 17 }}>
        <h2 style={{ fontSize: 16, margin: "0 0 12px" }}>1. Reporting details</h2>
        <label style={{ ...label, maxWidth: 260 }}>Reporting month<input value={period} onChange={e => setPeriod(e.target.value)} placeholder="e.g. 2083/09" style={input} /></label>
      </section>
      <section style={{ background: "#fff", border: "1px solid #e0e8eb", borderRadius: 12, padding: 19, marginBottom: 17 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}><div><h2 style={{ fontSize: 16, margin: "0 0 5px" }}>2. Enter downtime records</h2><p style={{ fontSize: 11, color: "#71818a", margin: 0 }}>Add one record per component and affected location. Add separate records for multiple locations.</p></div><button onClick={() => setEntries(old => [...old, blank()])} style={{ border: "1px solid #cbd9df", background: "#fff", borderRadius: 7, padding: "9px 12px", fontWeight: 800, cursor: "pointer" }}>+ Add another record</button></div>
        <div style={{ display: "grid", gap: 12, marginTop: 15 }}>
          {entries.map((entry, index) => {
            const status = classify(entry.totalHours);
            const options = components.find(group => group.title === entry.title)?.items || [];
            return <article key={index} style={{ border: "1px solid #e4ebee", borderRadius: 10, padding: 13 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 11 }}><b style={{ fontSize: 12 }}>Downtime record {index + 1}</b><span style={{ fontSize: 10, fontWeight: 800, padding: "5px 9px", borderRadius: 20, background: status === "RED" ? "#fde8e7" : status === "AMBER" ? "#fff4d9" : status === "GREEN" ? "#e8f5ec" : "#edf0f4", color: status === "RED" ? "#a32620" : status === "AMBER" ? "#8a5b00" : status === "GREEN" ? "#176b37" : "#536171" }}>{status === "NOT REPORTED" ? "PENDING VALUE" : status}</span></div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(175px,1fr))", gap: 10 }}>
                <label style={label}>KRI title<select value={entry.title} onChange={e => update(index, "title", e.target.value)} style={input}>{components.map(group => <option key={group.title}>{group.title}</option>)}</select></label>
                <label style={label}>IT component<select value={entry.component} onChange={e => update(index, "component", e.target.value)} style={input}>{options.map(item => <option key={item}>{item}</option>)}</select></label>
                <label style={label}>Location type<select value={entry.location} onChange={e => update(index, "location", e.target.value)} style={input}><option>Branch</option><option>Off-site</option></select></label>
                <label style={label}>Total downtime (hours)<input type="number" min="0" step="0.01" value={entry.totalHours} onChange={e => update(index, "totalHours", e.target.value)} placeholder="e.g. 2.5" style={input} /></label>
              </div>
              <label style={{ ...label, marginTop: 10 }}>Remarks / incident description<textarea rows={2} value={entry.remarks} onChange={e => update(index, "remarks", e.target.value)} placeholder="Describe the outage, cause, impact, affected services or recovery details" style={{ ...input, resize: "vertical" }} /></label>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginTop: 9, fontSize: 11, color: "#657985" }}><span>Threshold check: {entry.totalHours ? (Number(entry.totalHours) * 60).toFixed(0) + " minutes" : "Awaiting value"}</span>{status === "RED" && <b style={{ color: "#a32620" }}>RCA required · ORMC escalation trigger</b>}</div>
              {entries.length > 1 && <button onClick={() => setEntries(old => old.filter((_, i) => i !== index))} style={{ marginTop: 9, border: 0, background: "#fff1f0", color: "#9b3730", borderRadius: 6, padding: "7px 10px", cursor: "pointer" }}>Remove record</button>}
            </article>;
          })}
        </div>
        <label style={{ ...label, marginTop: 14 }}>Submission-level remarks<textarea rows={2} value={notes} onChange={e => setNotes(e.target.value)} style={{ ...input, resize: "vertical" }} placeholder="Optional additional explanation for ORMD" /></label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 13 }}>{["GREEN","AMBER","RED"].map(s => <span key={s} style={{ fontSize: 11, background: "#f4f7f8", borderRadius: 7, padding: "7px 10px" }}>{s}: {counts[s] || 0}</span>)}</div>
        <button onClick={submit} disabled={busy} style={{ marginTop: 15, background: "#176f6b", color: "#fff", border: 0, borderRadius: 8, padding: "12px 18px", fontWeight: 800, cursor: busy ? "wait" : "pointer" }}>{busy ? "Submitting…" : "Submit IT data to ORMD"}</button>
        {message && <p role="status" style={{ background: "#eef7f4", padding: 12, borderRadius: 8, fontSize: 12, lineHeight: 1.5, color: "#245c4d" }}>{message}</p>}
      </section>
      <section style={{ background: "#fff", border: "1px solid #e0e8eb", borderRadius: 12, padding: 19 }}>
        <h2 style={{ fontSize: 16, margin: "0 0 12px" }}>3. Submission history</h2>
        {history.length === 0 ? <p style={{ fontSize: 12, color: "#71818a" }}>No previous IT submissions.</p> : <div style={{ overflowX: "auto" }}><table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}><thead><tr>{["Period","Records","Status","Submitted at"].map(h => <th key={h} style={{ textAlign: "left", padding: 9, background: "#f3f6f8" }}>{h}</th>)}</tr></thead><tbody>{history.map(item => <tr key={item.id}><td style={{ padding: 9 }}>{item.period}</td><td style={{ padding: 9 }}>{item.rows?.length || 0}</td><td style={{ padding: 9 }}>{item.status}</td><td style={{ padding: 9 }}>{item.submittedAt ? new Date(item.submittedAt).toLocaleString() : "—"}</td></tr>)}</tbody></table></div>}
      </section>
      <p style={{ fontSize: 10, color: "#929fa5", marginTop: 14 }}>Demonstration system. Use synthetic downtime records only. One row represents one component/location occurrence.</p>
    </div>
  </main>;
}
