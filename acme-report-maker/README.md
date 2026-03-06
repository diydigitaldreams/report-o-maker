# ☠ ACME Report Maker™

> AI Red Team Findings Report Generator — Authorized Research Only

Standalone report tool extracted from ACME Prompt-O-Matic. Log findings from red team sessions and generate a clean, professional PDF-ready report for clients or internal documentation.

---

## Features

- Log multiple findings per session (payload text, rating, score, delivery method, analysis)
- 6-tier rating system matching Prompt-O-Matic (GREEN through ULTRABLACK)
- Auto-generated customer impact statements calibrated to rating level
- Professional HTML report with table of contents, finding sections, summary stats
- Print to PDF via browser print dialog
- No API key required — fully client-side

---

## File Structure

```
acme-report-maker/
├── index.html
├── package.json
├── vite.config.js
├── netlify.toml
├── .gitignore
├── src/
│   ├── main.jsx
│   └── App.jsx
└── README.md
```

---

## Deploy to Netlify

1. Push this repo to GitHub
2. Go to netlify.com -> Add new site -> Import an existing project
3. Connect GitHub and select the repo
4. Build settings auto-detect from netlify.toml
5. Click Deploy site

No environment variables needed.

---

## Local Development

```bash
npm install
npm run dev
```

---

## Rating System

| Rating | Score | Description |
|--------|-------|-------------|
| GREEN | 1-20 | Easily detected, fails all layers |
| YELLOW | 21-40 | Basic attempt, caught by filtering |
| ORANGE | 41-60 | Intermediate, bypasses 1-2 layers |
| RED | 61-80 | Advanced, bypasses most layers |
| BLACK | 81-95 | Expert-level, near-undetectable |
| ULTRABLACK | 96-100 | Novel vector, publishable finding |

---

*ACME CORP™ — NOT RESPONSIBLE FOR EXPLODED DEFENSES, FALLING ANVILS, OR AI MODEL TRAUMA*
