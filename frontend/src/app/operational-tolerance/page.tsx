"use client";

import { useMemo, useState } from "react";

type Status = "GREEN" | "AMBER" | "RED" | "BOUNDARY REVIEW" | "NOT REPORTED";
type Tolerance = {
  code: string;
  name: string;
  measure: string;
  green: string;
  amber: string;
  red: string;
  scope: string;
  unit: string;
  kind: "minutes" | "loss" | "events" | "turnover";
};

const tolerances: Tolerance[] = [
  {
    code: "ORT-01", name: "System Outage", measure: "Longest service outage duration",
    green: "< 60 minutes", amber: "60–120 minutes (inclusive)", red: "> 120 minutes",
    scope: "Critical Transaction Processing Systems: Core Banking, ATM, nBank (Mobile/Internet Banking), Corporate Pay, Nabil Remit, SWIFT, NCHL Connect IPS/RTGS, Business Process Management and API Management System. Also includes inability to activate the DR site when production is down.",
    unit: "minutes", kind: "minutes"
  },
  {
    code: "ORT-02", name: "Physical Safety & Security", measure: "Net financial loss",
    green: "No net loss (Rs. 0)", amber: "> Rs. 0 up to Rs. 1 million", red: "> Rs. 1 million",
    scope: "Assess the net financial loss arising from physical safety and security incidents.",
    unit: "NPR", kind: "loss"
  },
  {
    code: "ORT-03", name: "Internal Fraud", measure: "Number of events / findings",
    green: "No event", amber: "No Amber band defined", red: "Any event (> 0)",
    scope: "Includes misreporting, employee theft and insider trading.",
    unit: "events", kind: "events"
  },
  {
    code: "ORT-04", name: "Employment Practices & Workplace Safety", measure: "Number of events / findings",
    green: "No event", amber: "No Amber band defined", red: "Any event (> 0)",
    scope: "Includes employee-safety violations and discrimination based on caste, colour, sex or creed.",
    unit: "events", kind: "events"
  },
  {
    code: "ORT-05", name: "Employee Turnover", measure: "Permanent-staff resignation rate during the fiscal year",
    green: "< 10%", amber: "> 10% to 12%", red: "> 12%",
    scope: "Count permanent-staff resignations during the fiscal year as a percentage of the applicable permanent-staff base. Confirm the approved denominator and fiscal-year calculation before production use.",
    unit: "%", kind: "turnover"
  },
  {
    code: "ORT-06", name: "External Environment Related", measure: "Number of events / findings",
    green: "No event", amber: "No Amber band defined", red: "Any event (> 0)",
    scope: "Includes external fraud, forgery, robbery, hacking attempts, and damage to physical assets due to vandalism or terrorism.",
    unit: "events", kind: "events"
  }
];

function assess(metric: Tolerance, raw: string): Status {
  if (raw.trim() === "") return "NOT REPORTED";
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) return "NOT REPORTED";
  if (metric.kind === "minutes") return value < 60 ? "GREEN" : value <= 120 ? "AMBER" : "RED";
  if (metric.kind === "loss") return value === 0 ? "GREEN" : value <= 1_000_000 ? "AMBER" : "RED";
  if (metric.kind === "events") return value === 0 ? "GREEN" : "RED";
  if (value < 10) return "GREEN";
  if (value === 10) return "BOUNDARY REVIEW";
  if (value <= 12) return "AMBER";
  return "RED";
}

const statusStyle: Record<Status, React.CSSProperties> = {
  GREEN: { background: "#e8f5ec", color: "#176b37" },
  AMBER: { background: "#fff4d9", color: "#8a5b00" },
  RED: { background: "#fde8e7", color: "#a32620" },
  "BOUNDARY REVIEW": { background: "#eee8fb", color: "#5d3b91" },
  "NOT REPORTED": { background: "#edf0f4", color: "#536171" }
};

export default function OperationalTolerancePage() {
  const [actuals, setActuals] = useState<Record<string, string>>({});
  const assessed = useMemo(() => tolerances.map(item => ({ ...item, actual: actuals[item.code] ?? "", status: assess(item, actuals[item.code] ?? "") })), [actuals]);
  const counts = assessed.reduce((acc, item) => { acc[item.status] = (acc[item.status] ?? 0) + 1; return acc; }, {} as Record<string, number>);

  return (
    <main style={{ minHeight: "100vh", background: "#f5f7fa", color: "#172638", padding: "32px clamp(16px, 4vw, 56px)", fontFamily: "Arial, sans-serif" }}>
      <div style={{ maxWidth: 1240, margin: "0 auto" }}>
        <div style={{ color: "#607184", fontSize: 12, fontWeight: 700, letterSpacing: 1.2 }}>GROUP-B / OPERATIONAL RISK MANAGEMENT</div>
        <h1 style={{ margin: "10px 0 8px", fontSize: 30 }}>Bank-wide Operational Risk Tolerance</h1>
        <p style={{ margin: "0 0 22px", color: "#5c6b7a", lineHeight: 1.55 }}>Six operational risk tolerance indicators and their previously supplied Green, Amber and Red boundaries. Enter an actual value to preview its classification.</p>
        <div style={{ border: "1px solid #e6d5a7", background: "#fff9e9", borderRadius: 10, padding: 14, marginBottom: 22, color: "#72551b", lineHeight: 1.5 }}>
          <b>Prototype note:</b> This is a separate demonstration module. Values are preloaded from the earlier tolerance information. Actual values entered here remain in this browser session only; no bank data is transmitted or saved to a central database.
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12, marginBottom: 22 }}>
          {(["GREEN", "AMBER", "RED", "BOUNDARY REVIEW", "NOT REPORTED"] as Status[]).map(status => (
            <div key={status} style={{ background: "#fff", border: "1px solid #e4e9ef", borderRadius: 10, padding: 14 }}>
              <div style={{ color: "#647487", fontSize: 11, fontWeight: 700 }}>{status}</div>
              <div style={{ fontSize: 26, fontWeight: 700, marginTop: 6 }}>{counts[status] ?? 0}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "grid", gap: 14 }}>
          {assessed.map(item => (
            <section key={item.code} style={{ background: "#fff", border: "1px solid #e2e8ef", borderRadius: 12, padding: 20, boxShadow: "0 2px 8px rgba(22,40,60,.03)" }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                <div>
                  <div style={{ color: "#647487", fontSize: 11, fontWeight: 700 }}>{item.code}</div>
                  <h2 style={{ fontSize: 19, margin: "5px 0" }}>{item.name}</h2>
                  <div style={{ color: "#5c6b7a", fontSize: 13 }}>{item.measure}</div>
                </div>
                <span style={{ ...statusStyle[item.status], padding: "7px 11px", borderRadius: 20, fontSize: 11, fontWeight: 800 }}>{item.status}</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10, margin: "16px 0" }}>
                <div style={{ background: "#f0f8f2", borderRadius: 8, padding: 11 }}><b style={{ color: "#176b37", fontSize: 11 }}>GREEN</b><div style={{ marginTop: 5, fontSize: 13 }}>{item.green}</div></div>
                <div style={{ background: "#fff8e8", borderRadius: 8, padding: 11 }}><b style={{ color: "#8a5b00", fontSize: 11 }}>AMBER</b><div style={{ marginTop: 5, fontSize: 13 }}>{item.amber}</div></div>
                <div style={{ background: "#fff0ef", borderRadius: 8, padding: 11 }}><b style={{ color: "#a32620", fontSize: 11 }}>RED</b><div style={{ marginTop: 5, fontSize: 13 }}>{item.red}</div></div>
              </div>
              <label style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, fontSize: 13, fontWeight: 700 }}>
                Actual value
                <input
                  aria-label={item.name + " actual value"}
                  type="number"
                  min="0"
                  step="any"
                  placeholder={item.kind === "loss" ? "Enter net loss in NPR" : item.kind === "minutes" ? "Enter minutes" : item.kind === "turnover" ? "Enter percentage" : "Enter event count"}
                  value={item.actual}
                  onChange={event => setActuals(previous => ({ ...previous, [item.code]: event.target.value }))}
                  style={{ border: "1px solid #ccd6e0", borderRadius: 7, padding: "9px 11px", width: 240, maxWidth: "100%", fontSize: 14 }}
                />
                <span style={{ color: "#6a7887", fontWeight: 400 }}>{item.unit}</span>
              </label>
              <p style={{ margin: "13px 0 0", color: "#5c6b7a", fontSize: 13, lineHeight: 1.55 }}><b>Scope:</b> {item.scope}</p>
              {item.code === "ORT-05" && item.status === "BOUNDARY REVIEW" && <p style={{ color: "#5d3b91", fontSize: 12, marginBottom: 0 }}>The source wording defines Green as below 10% and Amber as above 10% to 12%. Exactly 10% is therefore flagged for policy clarification rather than silently assigned a band.</p>}
            </section>
          ))}
        </div>
        <footer style={{ color: "#718093", fontSize: 12, marginTop: 24, borderTop: "1px solid #e0e6ed", paddingTop: 16 }}>Group-B · Separate operational tolerance prototype · Not connected to production data or email services</footer>
      </div>
    </main>
  );
}
