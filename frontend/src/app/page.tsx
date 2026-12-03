const portals = [
  { title: "ORMD Admin Portal", description: "Consolidated submissions, KRI review, breach monitoring, follow-up and reporting.", href: "/admin", code: "ORMD", cadence: "Central oversight" },
  { title: "IT Department", description: "Submit monthly IT operational risk indicators and supporting data.", href: "/it", code: "IT", cadence: "Monthly" },
  { title: "Digital Banking", description: "Submit monthly Digital Banking KRI values and supporting data.", href: "/digital-banking", code: "DIGI", cadence: "Monthly" },
  { title: "Human Resources", description: "Submit quarterly HR indicators and supporting data.", href: "/hr", code: "HR", cadence: "Quarterly" },
  { title: "Finance & Planning", description: "Upload the regulatory parameters and tolerance workbook for assessment.", href: "/finance-planning", code: "F&P", cadence: "As per reporting cycle" },
];

export default function Home() {
  return <main style={{ minHeight: "100vh", background: "#f3f6f8", color: "#183548", fontFamily: "Arial,sans-serif", padding: "34px 22px" }}>
    <div style={{ maxWidth: 1100, margin: "0 auto" }}>
      <div style={{ fontSize: 11, letterSpacing: 1.8, color: "#168078", fontWeight: 800 }}>NABIL BANK · OPERATIONAL RISK MANAGEMENT</div>
      <h1 style={{ fontSize: 32, margin: "12px 0 8px" }}>KRI Monitoring System</h1>
      <p style={{ color: "#647782", fontSize: 14, lineHeight: 1.6, maxWidth: 720, margin: "0 0 28px" }}>Select the portal relevant to your role. Login has been removed for this demonstration environment.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 15 }}>
        {portals.map((portal) => <a key={portal.code} href={portal.href} style={{ display: "block", background: "#fff", border: "1px solid #dfe8eb", borderRadius: 13, padding: 21, textDecoration: "none", color: "inherit", boxShadow: "0 3px 12px rgba(20,50,60,.04)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ fontSize: 11, fontWeight: 800, color: "#168078", letterSpacing: 1 }}>{portal.code}</span><span style={{ fontSize: 10, color: "#657984", background: "#f0f5f5", padding: "5px 8px", borderRadius: 20 }}>{portal.cadence}</span></div>
          <h2 style={{ fontSize: 18, margin: "14px 0 7px" }}>{portal.title}</h2>
          <p style={{ color: "#71818a", fontSize: 12, lineHeight: 1.6, minHeight: 40, margin: 0 }}>{portal.description}</p>
          <div style={{ color: "#176f68", fontSize: 12, fontWeight: 800, marginTop: 18 }}>Open portal →</div>
        </a>)}
      </div>
      <p style={{ marginTop: 25, padding: 13, borderRadius: 8, background: "#fff7e8", color: "#805b21", fontSize: 11, lineHeight: 1.6 }}>Demo access notice: these portals are publicly accessible without authentication. Use synthetic demonstration data only. Do not enter confidential, personal, customer or production banking information.</p>
    </div>
  </main>;
}
