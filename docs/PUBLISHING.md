# Publishing Guide

Use these steps to publish Executive QA View as a standalone public GitHub repository.

## 1. Final Local Review

From the project folder:

```bash
python -m json.tool data/quality-mock-data.json
python -m http.server 8000
```

Open `http://localhost:8000` and verify:

- Filters update the KPIs, risk queue, quality posture, and AI Insight.
- The copy summary button works or shows the manual fallback.
- No private names, credentials, customer data, screenshots, or internal references are present.
- `.env.example` contains empty placeholder values only.

## 2. Create A Clean Repository

Create a new empty repository on GitHub, then run:

```bash
git init
git add .
git commit -m "Create Executive QA View static demo"
git branch -M main
git remote add origin https://github.com/<your-user>/Executive-QA-View.git
git push -u origin main
```

## 3. Suggested Repository Settings

- Visibility: public only after the sanitization checklist is complete.
- Description: `Static executive QA dashboard with fictional data and local AI-style insights.`
- Topics: `qa`, `sdet`, `quality-engineering`, `accessibility`, `contract-testing`,
  `portfolio`, `vanilla-javascript`.
- GitHub Pages: optional. If enabled, deploy from the `main` branch root.

## 4. Public README Positioning

Keep the public story focused on:

- QA leadership and executive communication.
- SDET metrics translated into release decisions.
- AI-augmented workflow simulated locally with transparent rules.
- Privacy-first portfolio design using fictional data.

Do not add claims that depend on private evidence or unpublished client work.
