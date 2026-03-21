# EmotiSpeak Coach

EmotiSpeak Coach is an emotion‑aware home practice platform for pediatric speech therapy. It helps children aged 4–10 practice articulation exercises at home while giving parents and speech‑language pathologists (SLPs) clear, objective data about practice quality and consistency.

This repository currently contains the Phase 1 backend and MVP web app:

- ASP.NET Core Web API with clean separation of entities, services, and controllers
- PostgreSQL data store via EF Core, with a schema designed for:
  - Parent users, child profiles, sound targets, practice sessions, and utterances
  - Cascade deletes, range constraints, and JSON metadata for future AI signals
  - Case‑insensitive unique email handling
- JWT‑based authentication (register, login, `/api/auth/me`)
- Authenticated child profile management (`/api/children`)
- Foundational endpoints for speech practice sessions and utterances (to power future AI feedback loops)
- Secure configuration pattern using secret storage for database credentials and JWT keys

## Local development checkpoint (v0.2.0)

- Backend API supports the current web MVP flow (auth, children, sound targets, sessions, utterances).
- Local PostgreSQL is supported at `localhost:5432` (database: `emotispeakcoach`).
- Use `dotnet user-secrets` for secure local values such as `Postgres:Password`, optional `Postgres:LocalPassword`, and `Jwt:SigningKey`.
- Frontend includes age-aware theming and a child-friendly celebration layer, and is installable as a PWA.

The long‑term goal is to add AI‑driven articulation scoring and emotion‑aware adaptation, and to validate the system through clinical collaborations and publications as part of an EB‑1A‑ready research and IP track.
