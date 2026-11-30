# GraphSatchel development guidance

Before starting a task, read [docs/PROJECT_CONTEXT.md](docs/PROJECT_CONTEXT.md) for the field workflow, design rationale, validation status and current priority. Follow the user’s current request if it differs from the suggested milestone.

- The product is an offline pre-refresh survey for a multi-tenant data center. UI, domain fixtures, documentation and demo narration are English.
- Preserve actual Relate WASM integration in the dedicated worker and OPFS. The UI must read back the local engine's graph; do not replace it with the download JSON or an in-memory mock.
- Scope is computed server-side from the work order and permissions. Information visibility, physical access and inspection rights are distinct. Test exclusions for S-14 (irrelevant), S-20/R14 (forbidden), and C-99/port 9 (unauthorized connections).
- New package preparation must preserve previous completed packages until a fresh import has passed durable verification. Never label work ready offline merely because a request downloaded successfully.
- Observations are append-only. Only a server receipt clears an outbox event. Submission retries must remain idempotent. Changed offline authority routes evidence to review, not silent deletion or inventory mutation.
- This repository contains only fictional demo data and deliberately public demo identities. Do not add production data or credentials.
- Run `npm run build` and `npm test` after relevant implementation changes. Use `npm run setup` once to install into the isolated Python environment and restore locked frontend dependencies.
- See `docs/verification.md` for precisely what was verified. Do not claim physical-iPad or Docker tests unless actually performed.
