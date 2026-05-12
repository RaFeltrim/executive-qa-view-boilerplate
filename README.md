# Executive QA View

Executive QA View is a compact, static dashboard for explaining quality posture to engineering
leaders without exposing production data. It demonstrates how a QA Pleno / SDET can combine
automation metrics, risk triage, accessibility checks, API contract health, and AI-assisted
executive communication in a public, privacy-safe portfolio project.

The app runs fully offline from local files. It uses fictional seed data and a deterministic
"Gemini-style" insight generator; no API keys, network services, telemetry, or real AI calls are
used by default.

## Demo Scope

- Executive dashboard for quality status across fictional delivery streams.
- KPI filters by sprint, project, and criticality.
- KPIs for pass rate, flaky tests, mean time to detect, escaped defects, accessibility score, and
  API contract health.
- Prioritized risk queue with severity, signal, owner role, and recommended action.
- Local AI Insight section that generates a summary from filtered data using transparent rules.
- Copy summary button with Clipboard API support and a manual fallback.

## Stack

- HTML, CSS, and vanilla JavaScript.
- Local JSON seed data in `data/quality-mock-data.json`.
- No package manager, build step, backend, database, or external API.

## How To Run

From this folder:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

Opening `index.html` directly from the file system may block the JSON request in some browsers.
Use the static server command above for the intended local demo.

## QA Decisions

This boilerplate is intentionally small, but it models practical QA thinking:

- Weighted pass rate and contract health are computed from filtered runs instead of hardcoded UI
  values.
- Flaky tests and escaped defects are shown as executive risks, not just engineering noise.
- Accessibility is treated as a first-class release signal.
- Risks include recommended next actions so the dashboard supports decisions, not only reporting.
- The AI-style summary is deterministic and explainable, making it safe for demos and interviews.

## Privacy And Sanitization

All content is fictional. The project does not include customer names, internal project names,
production metrics, credentials, screenshots, logs, or academic delivery material.

Before publishing, review:

- `docs/SANITIZATION.md`
- `.env.example`
- `data/quality-mock-data.json`

## Future Integration

A real Gemini integration could be added later behind explicit environment variables and a server
boundary. This boilerplate does not implement that integration because the public default should
remain safe, reproducible, and offline.
