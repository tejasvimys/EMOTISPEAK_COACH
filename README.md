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

### v0.3.0 – ASR Plumbing (Dev Echo)
- Backend-centric ASR endpoint (`/api/asr/utterances`) is integrated into the practice flow
- Frontend records microphone audio, submits audio + metadata, and receives recognized text + accuracy
- Per-utterance accuracy is logged through the ASR pipeline for immediate feedback and analytics

### v0.4.0 – Accuracy-Based Stars and Reward Tracking (Current)
- Stars are now a **performance-linked engagement metric** tied to per-utterance accuracy thresholds
- The system logs and persists:
  - Per-utterance accuracy (ASR scoring)
  - Per-session rewards (`Session.StarsEarned`)
  - Per-child cumulative rewards (`Child.TotalStars`)
- Practice and children screens now surface session stars and child total stars

### Next phases
- Engagement metrics (latency, error streaks, drop-offs)
- Adaptive difficulty policy driven by performance + engagement
- Pilot study and clinical validation

## For Clinicians

EmotiSpeak Coach is an AI-ready home practice platform for articulation therapy. It provides:
- Age-adjusted, child-friendly interfaces for children aged 4–10.
- Structured practice flows organized by sound and word, with picture support.
- Per-utterance accuracy scores, per-session stars and summaries, and cumulative child progress.

The current version is intended as a home practice companion, not a diagnostic tool. It is designed to support:
- More consistent and motivating home practice between sessions.
- Objective logs of practice quantity and quality, including attempts, accuracy, stars, adherence, latency, and attempt patterns, that can be reviewed alongside clinical judgement.

Future versions will incorporate more advanced speech recognition and engagement modeling. We are currently planning a pilot study to explore feasibility, adherence, and preliminary clinical impact.

The long‑term goal is to add AI‑driven articulation scoring and emotion‑aware adaptation, and to validate the system through clinical collaborations and publications as part of an EB‑1A‑ready research and IP track.
