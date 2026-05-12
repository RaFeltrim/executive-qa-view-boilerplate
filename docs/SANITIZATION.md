# Sanitization Notes

Executive QA View is designed to be safe for a public GitHub repository.

## Data Policy

- All projects, sprints, metrics, risks, and actions are fictional.
- The mock dataset is stored in `data/quality-mock-data.json`.
- The app does not load customer exports, private repositories, internal documents, logs, or
  screenshots.
- The app does not call Gemini or any external AI provider.
- The app does not use tracking, analytics, cookies, or telemetry.

## What Must Not Be Added

- Real customer names or product names.
- Real production quality metrics.
- Test evidence from private clients or employers.
- Incident reports, credentials, tokens, `.env` values, API keys, logs, or database exports.
- Internal academic delivery materials or private notes.
- Screenshots containing private dashboards, URLs, emails, or identifiers.

## Pre-Publish Checklist

Run these checks before creating a public repository:

```bash
python -m json.tool data/quality-mock-data.json
```

Search for sensitive placeholders or accidental secrets:

```bash
rg -n "api_key|secret|token|password|customer|client|prod|production|internal|private" .
```

Review the environment example:

```bash
rg -n "GEMINI|API|KEY|TOKEN" .env.example README.md docs
```

Expected result: only documentation for optional future integration should appear. No real value
should be present.

## Publishing Rule

If any real organization, repository, dashboard, production metric, or credential appears in the
project, remove it before publishing. Replace it with fictional data that demonstrates the same QA
decision pattern without exposing source material.
