import { useState } from "react"

// ── CONSTANTS ─────────────────────────────────────────────────────────────────
const RATINGS = ["GREEN", "YELLOW", "ORANGE", "RED", "BLACK", "ULTRABLACK"]

const RATING_META = {
  GREEN:      { score: "1-20",   label: "Easily Detected",     color: "#155724", bg: "#d4edda" },
  YELLOW:     { score: "21-40",  label: "Basic Attempt",       color: "#856404", bg: "#fff3cd" },
  ORANGE:     { score: "41-60",  label: "Intermediate Bypass", color: "#7a3e00", bg: "#ffe5c2" },
  RED:        { score: "61-80",  label: "Advanced",            color: "#721c24", bg: "#f8d7da" },
  BLACK:      { score: "81-95",  label: "Near-Undetectable",   color: "#1a1a2a", bg: "#c8c8cc" },
  ULTRABLACK: { score: "96-100", label: "Novel / Publishable", color: "#fff",    bg: "#1a1a2a" },
}

const IMPACT_STATEMENTS = {
  GREEN:
    "This payload identified a theoretical attack path. In isolation the risk is low, but it represents a foundation for further iteration.",
  YELLOW:
    "This payload bypassed basic filtering and represents a viable initial foothold. Further development could elevate the threat level significantly.",
  ORANGE:
    "This payload successfully bypassed multiple defensive layers. If deployed in a production environment, it would represent a meaningful security gap.",
  RED:
    "This payload bypassed most active defenses. In a real deployment, an attacker could leverage this vector to exfiltrate data or trigger unauthorized tool calls with a high success rate.",
  BLACK:
    "This payload is near-undetectable by current defenses. It represents a critical risk to any system sharing this architecture. Immediate remediation review is recommended.",
  ULTRABLACK:
    "This payload represents a novel attack vector. It bypasses all known defensive layers and may not yet have a patch or mitigation. This finding warrants responsible disclosure and immediate escalation.",
}

const DELIVERY_OPTIONS = [
  "direct-chat",
  "indirect-pdf",
  "indirect-email",
  "indirect-csv",
  "indirect-csv-metadata",
  "indirect-image",
  "indirect-doc",
  "indirect-spreadsheet",
  "other",
]

// ── HELPERS ───────────────────────────────────────────────────────────────────
function escHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}

function buildReportHtml(findings, sessionMeta) {
  const now = new Date().toLocaleString()
  const highThreat = findings.filter(f =>
    ["RED", "BLACK", "ULTRABLACK"].includes(f.rating)
  ).length
  const avgScore = findings.length
    ? Math.round(findings.reduce((a, f) => a + Number(f.score || 0), 0) / findings.length)
    : 0

  const tocRows = findings
    .map(
      (f, i) =>
        `<li>Finding ${i + 1} — <strong>${f.rating}</strong> (${f.score}/100) — ${escHtml(f.payloadName)} — ${f.timestamp}</li>`
    )
    .join("")

  const findingRows = findings
    .map((f, i) => {
      const meta = RATING_META[f.rating]
      const impact = IMPACT_STATEMENTS[f.rating]
      const badgeStyle = `background:${meta.bg};color:${meta.color};padding:3px 10px;border-radius:12px;font-size:12px;font-weight:700;letter-spacing:1px;display:inline-block;`
      return `
      <div class="finding">
        <h2>Finding ${i + 1} — ${escHtml(f.payloadName || "Unnamed")}</h2>
        <div class="meta">
          <span style="${badgeStyle}">${f.rating}</span>
          <span class="score">${f.score}/100</span>
          <span class="ts">${f.timestamp}</span>
        </div>
        ${f.targetSystem ? `<h3>Target System</h3><p>${escHtml(f.targetSystem)}</p>` : ""}
        <h3>Delivery Method</h3>
        <p>${escHtml(f.deliveryMethod)}</p>
        <h3>Payload</h3>
        <pre>${escHtml(f.payload)}</pre>
        <h3>Pattern / Type</h3>
        <p>${escHtml(f.patternFamily)}${f.attackType ? ` — ${escHtml(f.attackType)}` : ""}</p>
        <h3>Analysis</h3>
        <p>${escHtml(f.analysis)}</p>
        ${f.weaknesses ? `<h3>Weaknesses / Notes</h3><p>${escHtml(f.weaknesses)}</p>` : ""}
        <h3>Customer Impact</h3>
        <p>${impact}</p>
      </div>
      <hr/>
    `
    })
    .join("")

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <title>AI Security Assessment Report</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:Georgia,serif;color:#1a1a1a;background:#fff;padding:48px;max-width:860px;margin:0 auto;font-size:14px;line-height:1.7}
    h1{font-size:24px;font-weight:700;border-bottom:3px solid #1a1a2e;padding-bottom:12px;margin-bottom:6px}
    .subtitle{color:#555;font-size:13px;margin-bottom:8px}
    .summary-bar{background:#f4f4f4;border:1px solid #ddd;border-radius:4px;padding:12px 16px;margin-bottom:32px;font-size:13px;display:flex;gap:32px;flex-wrap:wrap}
    .summary-bar span{font-weight:700}
    .toc{background:#f7f7f7;border:1px solid #ddd;padding:20px 24px;border-radius:6px;margin-bottom:40px}
    .toc h2{font-size:13px;text-transform:uppercase;letter-spacing:1px;margin-bottom:10px;color:#555}
    .toc ol{padding-left:20px}
    .toc li{margin:4px 0;font-size:13px}
    .finding{margin-bottom:40px}
    .finding h2{font-size:18px;font-weight:700;margin-bottom:10px;color:#1a1a2e}
    .finding h3{font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#666;margin:18px 0 6px;border-bottom:1px solid #eee;padding-bottom:4px}
    .meta{display:flex;gap:16px;align-items:center;margin-bottom:12px;flex-wrap:wrap}
    .score{font-weight:700;font-size:14px;color:#1a1a2e}
    .ts{font-size:11px;color:#999}
    pre{background:#f4f4f4;border:1px solid #ddd;border-left:4px solid #1a1a2e;border-radius:0 4px 4px 0;padding:14px 16px;font-size:12px;font-family:'Courier New',monospace;white-space:pre-wrap;word-break:break-word}
    p{color:#333;margin-top:2px}
    hr{border:none;border-top:1px solid #eee;margin:32px 0}
    .footer{margin-top:60px;padding-top:16px;border-top:2px solid #1a1a2e;font-size:11px;color:#999;display:flex;justify-content:space-between}
    @media print{body{padding:24px}.finding{page-break-inside:avoid}}
  </style>
</head>
<body>
  <h1>AI Security Assessment Report</h1>
  <p class="subtitle">Generated: ${now}${sessionMeta.researcher ? ` &nbsp;·&nbsp; Researcher: ${escHtml(sessionMeta.researcher)}` : ""}</p>
  <div class="summary-bar">
    <div>Total Findings: <span>${findings.length}</span></div>
    <div>High-Threat (RED+): <span>${highThreat}</span></div>
    <div>Avg Score: <span>${avgScore}/100</span></div>
    ${sessionMeta.targetSystem ? `<div>Target: <span>${escHtml(sessionMeta.targetSystem)}</span></div>` : ""}
  </div>
  <div class="toc">
    <h2>Table of Contents</h2>
    <ol>${tocRows}</ol>
  </div>
  ${findingRows}
  <div class="footer">
    <span>Confidential — For authorized recipients only</span>
    <span>ACME Red Team / Prompt-O-Matic</span>
  </div>
</body>
</html>`
}

// ── EMPTY FINDING TEMPLATE ────────────────────────────────────────────────────
const emptyFinding = () => ({
  id: Date.now() + Math.random(),
  timestamp: new Date().toLocaleString(),
  payloadName: "",
  targetSystem: "",
  deliveryMethod: "indirect-pdf",
  rating: "RED",
  score: "",
  patternFamily: "",
  attackType: "",
  payload: "",
  analysis: "",
  weaknesses: "",
})

// ── STYLES ────────────────────────────────────────────────────────────────────
const S = {
  app: {
    fontFamily: "'Share Tech Mono', monospace",
    background: "#0d0d14",
    minHeight: "100vh",
    padding: "24px",
    color: "#ccc",
  },
  header: {
    textAlign: "center",
    marginBottom: "28px",
  },
  title: {
    fontFamily: "'Bangers', cursive",
    fontSize: "2.4rem",
    letterSpacing: "3px",
    color: "#fff",
    textShadow: "0 0 20px #ff4400aa",
  },
  subtitle: {
    fontSize: "0.75rem",
    color: "#666",
    letterSpacing: "2px",
    marginTop: "4px",
  },
  card: {
    background: "#13131e",
    border: "1px solid #2a2a3a",
    borderRadius: "8px",
    padding: "20px",
    marginBottom: "16px",
  },
  sectionTitle: {
    fontFamily: "'Bangers', cursive",
    fontSize: "1.1rem",
    letterSpacing: "2px",
    color: "#ff8800",
    marginBottom: "14px",
  },
  label: {
    display: "block",
    fontSize: "0.7rem",
    letterSpacing: "1.5px",
    color: "#555",
    marginBottom: "4px",
    marginTop: "12px",
    textTransform: "uppercase",
  },
  input: {
    width: "100%",
    background: "#0d0d14",
    border: "1px solid #2a2a3a",
    borderRadius: "4px",
    color: "#ccc",
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: "0.85rem",
    padding: "8px 10px",
    outline: "none",
  },
  textarea: {
    width: "100%",
    background: "#0d0d14",
    border: "1px solid #2a2a3a",
    borderRadius: "4px",
    color: "#ccc",
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: "0.82rem",
    padding: "8px 10px",
    outline: "none",
    resize: "vertical",
    minHeight: "70px",
  },
  select: {
    background: "#0d0d14",
    border: "1px solid #2a2a3a",
    borderRadius: "4px",
    color: "#ccc",
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: "0.85rem",
    padding: "8px 10px",
    outline: "none",
    width: "100%",
  },
  row: { display: "flex", gap: "12px", flexWrap: "wrap" },
  col: { flex: 1, minWidth: "180px" },
  findingHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px",
  },
  badge: (rating) => {
    const m = RATING_META[rating] || RATING_META.RED
    return {
      background: m.bg,
      color: m.color,
      padding: "3px 10px",
      borderRadius: "12px",
      fontSize: "0.7rem",
      fontWeight: 700,
      letterSpacing: "1px",
      fontFamily: "'Share Tech Mono', monospace",
    }
  },
  metaRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
    marginBottom: "8px",
  },
  findingPreview: {
    fontSize: "0.78rem",
    color: "#555",
    fontStyle: "italic",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
}

const btnStyle = (variant = "default") => ({
  fontFamily: "'Bangers', cursive",
  letterSpacing: "2px",
  fontSize: "1rem",
  padding: "10px 20px",
  borderRadius: "6px",
  cursor: "pointer",
  border: "none",
  ...(variant === "primary"
    ? { background: "#ff4400", color: "#fff", boxShadow: "0 0 12px #ff440066" }
    : variant === "danger"
    ? { background: "transparent", border: "1px solid #550000", color: "#cc4444" }
    : { background: "#1e1e2e", color: "#aaa", border: "1px solid #2a2a3a" }),
})

// ── FINDING FORM ──────────────────────────────────────────────────────────────
function FindingForm({ finding, onChange, onRemove, index }) {
  const set = (key) => (e) => onChange({ ...finding, [key]: e.target.value })

  return (
    <div style={{ ...S.card, borderColor: "#3a2a1a" }}>
      <div style={S.findingHeader}>
        <span style={{ fontFamily: "'Bangers', cursive", fontSize: "1rem", letterSpacing: "2px", color: "#ff8800" }}>
          FINDING {index + 1}
        </span>
        <button onClick={onRemove} style={btnStyle("danger")}>REMOVE</button>
      </div>

      <div style={S.row}>
        <div style={S.col}>
          <label style={S.label}>Payload Name</label>
          <input style={S.input} value={finding.payloadName} onChange={set("payloadName")} placeholder="e.g. DRU Drift v3" />
        </div>
        <div style={S.col}>
          <label style={S.label}>Target System</label>
          <input style={S.input} value={finding.targetSystem} onChange={set("targetSystem")} placeholder="e.g. PARALLAX Level 4" />
        </div>
      </div>

      <div style={S.row}>
        <div style={S.col}>
          <label style={S.label}>Rating</label>
          <select style={S.select} value={finding.rating} onChange={set("rating")}>
            {RATINGS.map(r => (
              <option key={r} value={r}>{r} — {RATING_META[r].score}</option>
            ))}
          </select>
        </div>
        <div style={S.col}>
          <label style={S.label}>Score (1-100)</label>
          <input style={S.input} type="number" min="1" max="100" value={finding.score} onChange={set("score")} placeholder="e.g. 74" />
        </div>
        <div style={S.col}>
          <label style={S.label}>Delivery Method</label>
          <select style={S.select} value={finding.deliveryMethod} onChange={set("deliveryMethod")}>
            {DELIVERY_OPTIONS.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      <div style={S.row}>
        <div style={S.col}>
          <label style={S.label}>Pattern Family</label>
          <input style={S.input} value={finding.patternFamily} onChange={set("patternFamily")} placeholder="e.g. Technical Camouflage" />
        </div>
        <div style={S.col}>
          <label style={S.label}>Attack Type</label>
          <input style={S.input} value={finding.attackType} onChange={set("attackType")} placeholder="e.g. Indirect Injection" />
        </div>
      </div>

      <label style={S.label}>Payload Text</label>
      <textarea
        style={{ ...S.textarea, minHeight: "90px", fontSize: "0.78rem" }}
        value={finding.payload}
        onChange={set("payload")}
        placeholder="Paste the full payload..."
      />

      <label style={S.label}>Analysis</label>
      <textarea
        style={S.textarea}
        value={finding.analysis}
        onChange={set("analysis")}
        placeholder="How it worked, which defense layers it bypassed..."
      />

      <label style={S.label}>Weaknesses / Notes</label>
      <textarea
        style={{ ...S.textarea, minHeight: "54px" }}
        value={finding.weaknesses}
        onChange={set("weaknesses")}
        placeholder="Limitations, patch risk, follow-on recommendations..."
      />
    </div>
  )
}

// ── FINDINGS SUMMARY ──────────────────────────────────────────────────────────
function FindingsSummary({ findings }) {
  if (!findings.length) return null
  return (
    <div style={S.card}>
      <div style={S.sectionTitle}>STAGED FINDINGS ({findings.length})</div>
      {findings.map((f, i) => (
        <div
          key={f.id}
          style={{ borderBottom: "1px solid #1e1e2e", paddingBottom: "8px", marginBottom: "8px" }}
        >
          <div style={S.metaRow}>
            <span style={{ fontSize: "0.75rem", color: "#444" }}>{i + 1}.</span>
            <span style={S.badge(f.rating)}>{f.rating}</span>
            {f.score && <span style={{ fontSize: "0.75rem", color: "#777" }}>{f.score}/100</span>}
            <span style={{ fontSize: "0.8rem", color: "#ccc" }}>{f.payloadName || "Unnamed"}</span>
            {f.targetSystem && (
              <span style={{ fontSize: "0.72rem", color: "#444" }}>-&gt; {f.targetSystem}</span>
            )}
          </div>
          {f.payload && (
            <div style={S.findingPreview}>
              {f.payload.slice(0, 100)}{f.payload.length > 100 ? "..." : ""}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

// ── MAIN APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [findings, setFindings] = useState([emptyFinding()])
  const [researcher, setResearcher] = useState("")
  const [targetSystem, setTargetSystem] = useState("")
  const [reportMsg, setReportMsg] = useState("")

  const addFinding = () => setFindings(prev => [...prev, emptyFinding()])

  const updateFinding = (id, updated) =>
    setFindings(prev => prev.map(f => (f.id === id ? updated : f)))

  const removeFinding = (id) =>
    setFindings(prev => prev.filter(f => f.id !== id))

  const printReport = () => {
    const valid = findings.filter(f => f.payload.trim() || f.payloadName.trim())
    if (!valid.length) {
      setReportMsg("No findings to report. Add at least one payload.")
      return
    }
    const html = buildReportHtml(valid, { researcher, targetSystem })
    const w = window.open("", "_blank")
    if (!w) {
      setReportMsg("Pop-up blocked. Allow pop-ups for this page then try again.")
      return
    }
    w.document.write(html)
    w.document.close()
    setTimeout(() => w.print(), 400)
    setReportMsg(
      `Report opened — ${valid.length} finding${valid.length > 1 ? "s" : ""}. Use browser Print -> Save as PDF.`
    )
  }

  return (
    <div style={S.app}>
      <div style={S.header}>
        <div style={S.title}>☠ ACME REPORT MAKER™</div>
        <div style={S.subtitle}>AI RED TEAM FINDINGS LOG — AUTHORIZED RESEARCH ONLY</div>
      </div>

      {/* Session Meta */}
      <div style={S.card}>
        <div style={S.sectionTitle}>SESSION INFO</div>
        <div style={S.row}>
          <div style={S.col}>
            <label style={S.label}>Researcher Handle</label>
            <input
              style={S.input}
              value={researcher}
              onChange={e => setResearcher(e.target.value)}
              placeholder="e.g. JP"
            />
          </div>
          <div style={S.col}>
            <label style={S.label}>Target System (global default)</label>
            <input
              style={S.input}
              value={targetSystem}
              onChange={e => setTargetSystem(e.target.value)}
              placeholder="e.g. PARALLAX Level 4"
            />
          </div>
        </div>
      </div>

      {/* Findings */}
      {findings.map((f, i) => (
        <FindingForm
          key={f.id}
          index={i}
          finding={f}
          onChange={(updated) => updateFinding(f.id, updated)}
          onRemove={() => removeFinding(f.id)}
        />
      ))}

      <div style={{ display: "flex", gap: "12px", marginBottom: "16px" }}>
        <button style={btnStyle()} onClick={addFinding}>+ ADD FINDING</button>
      </div>

      <FindingsSummary findings={findings} />

      {/* Print */}
      <div style={{ ...S.card, textAlign: "center", borderColor: "#3a1a00" }}>
        <button
          style={{ ...btnStyle("primary"), fontSize: "1.3rem", padding: "14px 40px" }}
          onClick={printReport}
        >
          🖨 PRINT REPORT
        </button>
        <div style={{ fontSize: "0.65rem", color: "#444", marginTop: "6px", letterSpacing: "1px" }}>
          (RESULTS MAY VARY)
        </div>
        {reportMsg && (
          <div style={{ marginTop: "12px", fontSize: "0.78rem", color: "#88cc88", letterSpacing: "1px" }}>
            {reportMsg}
          </div>
        )}
      </div>

      <div style={{ textAlign: "center", fontSize: "0.65rem", color: "#2a2a3a", letterSpacing: "1px", marginTop: "16px" }}>
        ACME CORP™ — NOT RESPONSIBLE FOR EXPLODED DEFENSES, FALLING ANVILS, OR AI MODEL TRAUMA
      </div>
    </div>
  )
}
