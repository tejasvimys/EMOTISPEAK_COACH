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

## What's implemented

### v0.2.0 – Celebration UX & Local Dev Setup
- Backend API supports auth, children, sound targets, sessions, utterances
- Local PostgreSQL at `localhost:5432` (database: `emotispeakcoach`)
- JWT authentication with secure secrets management
- Frontend with age-aware theming (4–6 vs 7–10) and celebration layer (floating emoji, confetti banner)
- Installable PWA with offline UI capability

### v0.2.1 – Backend-Driven Word Content (Current)
- **Word entity** in domain model (linked to SoundTargets)
- **3 sounds with backend-driven word lists:**
  - /r/ – rabbit, robot, rain, car, rocket
  - /s/ – sun, sock, bus, sand, juice
  - /l/ – lion, leaf, ball, blue, light
- **SoundTargetService** abstraction layer with `GetWordsForSoundAsync()`
- **GET /api/soundtargets/{id}/words** endpoint returning structured word data
- **Frontend** refactored to load words from API instead of hard-coded arrays
- **EF migration** applied with composite indices for query performance

### Next phases
- ASR integration for articulation accuracy scoring
- Engagement metrics (latency, error streaks, drop-offs)
- Adaptive difficulty and stars/rewards system
- Pilot study and clinical validation

The long‑term goal is to add AI‑driven articulation scoring and emotion‑aware adaptation, and to validate the system through clinical collaborations and publications as part of an EB‑1A‑ready research and IP track.
