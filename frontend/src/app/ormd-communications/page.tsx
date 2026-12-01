"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { DEPARTMENT_EMAIL_ROUTING, isValidOrmdSender } from "@/lib/email-routing";

type ActionType = "Initial request" | "Reminder" | "Overdue escalation" | "Follow-up";
type LogEntry = { id: number; department: string; type: ActionType; sender: string; recipients: string; time: string; note: string };

export default function OrmdCommunicationsPage() {
  const [sender, setSender] = useState("");
  const [period, setPeriod] = useState("2083/08");
  const [selected, setSelected] = useState<string[]>(["IT", "Digital Banking", "HR"]);
  const [note, setNote] = useState("");
  const [log, setLog] = useState<LogEntry[]>([]);
  const [message, setMessage] = useState("This screen is a workflow prototype. No email is sent.");
  const senderValid = isValidOrmdSender(sender);
  const chosen = useMemo(() => DEPARTMENT_EMAIL_ROUTING.filter((item) => selected.includes(item.department)), [selected]);

  function toggleDepartment(name: string) {
    setSelected((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name]);
  }

  function recordAction(type: ActionType) {
    if (!senderValid) {
      setMessage("Enter the authenticated ORMD personnel email address (@nabilbank.com) before recording this action.");
      return;
    }
    if (!chosen.length) {
      setMessage("Select at least one department.");
      return;
    }
    const now = new Date();
    const entries = chosen.map((item) => ({
      id: now.getTime() + Math.random(),
      department: item.department,
      type,
      sender: sender.trim(),
      recipients: [...item.to, ...item.cc].join(", "),
      time: now.toLocaleString(),
      note: note.trim() || "No additional note",
    }));
    setLog((current) => [...entries, ...current]);
    setMessage(`${type} action recorded for ${chosen.length} department(s). Demo only — no email was dispatched.`);
  }

  return (
    <main style={{ minHeight: "100vh", background: "#f5f7fb", color: "#172033", padding: "32px", fontFamily: "Arial, sans-serif" }}>
      <div style={{ maxWidth: 1180, margin: "0 auto" }}>
        <a href="/" style={{ color: "#315b9a", textDecoration: "none" }}>← Back to ORMD dashboard</a>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 20, marginTop: 18, flexWrap: "wrap" }}>
          <div><p style={{ color: "#64748b", fontSize: 12, letterSpacing: 1.2, fontWeight: 700 }}>ORMD ADMIN · COMMUNICATIONS</p><h1 style={{ fontSize: 30, margin: "6px 0" }}>KRI collection email control</h1><p style={{ color: "#64748b", marginTop: 6 }}>Initiate requests, monitor reminders and record overdue escalation centrally.</p></div>
          <span style={{ background: "#fff4d6", color: "#8a5a00", borderRadius: 20, padding: "9px 14px", fontSize: 12, fontWeight: 700 }}>EMAIL INTEGRATION PENDING</span>
        </div>

        <section style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 14, padding: 22, marginTop: 24 }}>
          <h2 style={{ fontSize: 18, margin: "0 0 16px" }}>1. ORMD sender and reporting cycle</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 16 }}>
            <label style={{ display: "grid", gap: 7, fontSize: 13, fontWeight: 700 }}>From — authenticated ORMD personnel
              <input value={sender} onChange={(e) => setSender(e.target.value)} placeholder="your.name@nabilbank.com" style={inputStyle} />
              <small style={{ color: sender ? (senderValid ? "#16804a" : "#b45309") : "#64748b", fontWeight: 400 }}>{sender ? (senderValid ? "Email format accepted for demo" : "Use an authorised @nabilbank.com ORMD account") : "The sender is not copied from the departmental CSV template."}</small>
            </label>
            <label style={{ display: "grid", gap: 7, fontSize: 13, fontWeight: 700 }}>Reporting period
              <input value={period} onChange={(e) => setPeriod(e.target.value)} style={inputStyle} />
            </label>
          </div>
          <p style={{ color: "#64748b", fontSize: 12, marginBottom: 0 }}>Production requirement: use the signed-in ORMD officer's Microsoft 365 identity through bank-approved Entra ID / Microsoft Graph delegated Mail.Send. Do not allow a free-text sender override in production.</p>
        </section>

        <section style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 14, padding: 22, marginTop: 18 }}>
          <h2 style={{ fontSize: 18, margin: "0 0 14px" }}>2. Department routing</h2>
          <div style={{ display: "grid", gap: 14 }}>
            {DEPARTMENT_EMAIL_ROUTING.map((item) => <div key={item.department} style={{ border: "1px solid #e2e8f0", borderRadius: 10, padding: 14 }}>
              <label style={{ display: "flex", gap: 10, alignItems: "center", fontWeight: 700 }}><input type="checkbox" checked={selected.includes(item.department)} onChange={() => toggleDepartment(item.department)} />{item.department}<span style={{ color: "#64748b", fontWeight: 400, fontSize: 12 }}>· {item.frequency} · Source: {item.sourceTemplate}</span></label>
              <div style={{ margin: "10px 0 0 26px", display: "grid", gap: 6, fontSize: 12 }}><div><b>To:</b> {item.to.join("; ")}</div><div><b>CC:</b> {item.cc.join("; ")}</div></div>
            </div>)}
          </div>
          <label style={{ display: "grid", gap: 7, marginTop: 16, fontSize: 13, fontWeight: 700 }}>Additional note / follow-up context
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="Add reporting instructions, outstanding items or follow-up notes…" style={{ ...inputStyle, resize: "vertical" }} />
          </label>
        </section>

        <section style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 14, padding: 22, marginTop: 18 }}>
          <h2 style={{ fontSize: 18, margin: "0 0 8px" }}>3. ORMD communication actions</h2>
          <p style={{ color: "#64748b", fontSize: 13, marginTop: 0 }}>IT and Digital Banking are monthly; HR is quarterly. ORMD Admin owns all initial requests, reminders, overdue escalation and follow-up.</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <button onClick={() => recordAction("Initial request")} style={buttonStyle}>Record initial request</button>
            <button onClick={() => recordAction("Reminder")} style={secondaryButtonStyle}>Record reminder</button>
            <button onClick={() => recordAction("Overdue escalation")} style={secondaryButtonStyle}>Record overdue escalation</button>
            <button onClick={() => recordAction("Follow-up")} style={secondaryButtonStyle}>Record follow-up</button>
          </div>
          <p role="status" style={{ background: "#f1f5f9", padding: 12, borderRadius: 8, fontSize: 13, marginTop: 16 }}>{message}</p>
        </section>

        <section style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 14, padding: 22, marginTop: 18 }}>
          <h2 style={{ fontSize: 18, margin: "0 0 14px" }}>4. Communication activity log</h2>
          {log.length === 0 ? <p style={{ color: "#64748b", fontSize: 13 }}>No actions recorded in this browser session yet.</p> : <div style={{ overflowX: "auto" }}><table style={{ borderCollapse: "collapse", width: "100%", fontSize: 12, minWidth: 760 }}><thead><tr>{["Time", "Department", "Action", "From", "To / CC", "Note"].map((label) => <th key={label} style={thStyle}>{label}</th>)}</tr></thead><tbody>{log.map((entry) => <tr key={entry.id}>{[entry.time, entry.department, entry.type, entry.sender, entry.recipients, entry.note].map((value, index) => <td key={index} style={tdStyle}>{value}</td>)}</tr>)}</tbody></table></div>}
          <p style={{ color: "#a16207", fontSize: 12, marginBottom: 0 }}>Prototype limitation: the activity log is held in browser memory only. It is not a central or tamper-evident audit record.</p>
        </section>

        <section style={{ background: "#eef4ff", border: "1px solid #cbdcf7", borderRadius: 14, padding: 18, marginTop: 18 }}>
          <b style={{ fontSize: 14 }}>Before real email dispatch is enabled</b>
          <ul style={{ fontSize: 13, lineHeight: 1.7, marginBottom: 0, color: "#334155" }}>
            <li>Connect Microsoft Entra ID authentication and enforce an ORMD Admin role on the server.</li>
            <li>Use Microsoft Graph delegated Mail.Send so the sender is the authenticated ORMD officer.</li>
            <li>Obtain IT / Information Security approval for scopes, consent, conditional access and audit retention.</li>
            <li>Persist routing, reporting cycles, dispatch results, responses, reminders and escalation history centrally.</li>
            <li>Configure approved working-day calendar, reminder intervals and senior-official escalation matrix.</li>
          </ul>
        </section>
      </div>
    </main>
  );
}

const inputStyle: CSSProperties = { width: "100%", border: "1px solid #cbd5e1", borderRadius: 8, padding: "11px 12px", fontSize: 13, background: "white", color: "#172033" };
const buttonStyle: React.CSSProperties = { background: "#174a8b", color: "white", border: 0, borderRadius: 8, padding: "11px 16px", cursor: "pointer", fontWeight: 700 };
const secondaryButtonStyle: React.CSSProperties = { background: "#edf2f8", color: "#24456d", border: "1px solid #d5dfec", borderRadius: 8, padding: "11px 16px", cursor: "pointer", fontWeight: 700 };
const thStyle: React.CSSProperties = { textAlign: "left", padding: 10, borderBottom: "1px solid #e2e8f0", color: "#475569" };
const tdStyle: React.CSSProperties = { padding: 10, borderBottom: "1px solid #edf2f7", verticalAlign: "top" };
