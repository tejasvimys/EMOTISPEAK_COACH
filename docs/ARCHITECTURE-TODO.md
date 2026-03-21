# EmotiSpeak Coach – Architecture and SDLC Documentation Prompts

Use the following prompts file-by-file with GitHub Copilot to generate engineering and evidence-oriented documentation for EmotiSpeak Coach.

## 1. Architecture Overview

Create `docs/architecture-overview.md` with the following prompt:

```text
<!-- GitHub Copilot: Generate a clear architecture overview for EmotiSpeak Coach. -->

# EmotiSpeak Coach – Architecture Overview

Goal:
- Document the current production-ish architecture for EmotiSpeak Coach.
- Include both a high-level diagram and a brief explanation of each component.

Requirements:
- Use Mermaid diagrams (sequence and component diagrams) to illustrate:
  - Frontend: React + Vite PWA (browser, desktop install).
  - Backend: ASP.NET Core API, EF Core, PostgreSQL.
  - ASR pipeline: PracticePage -> /api/asr/utterances -> IAsrService -> (DevEcho / future Azure).
  - Data flow: User -> Child -> SoundTarget -> Word -> Session -> Utterance.
- For each major component, add 2–3 bullet points explaining its role.
- Mention ASR modes (DevEcho vs Azure) and how configuration toggles behavior.
- Keep the document technology-specific enough (ASP.NET, PostgreSQL, React, Vite, PWA) to be useful for engineers and as evidence in EB1/patent documentation.
```

## 2. High-Level Design

Create `docs/hld-emotispeak-coach.md` with the following prompt:

```text
<!-- GitHub Copilot: Create a High-Level Design (HLD) document for EmotiSpeak Coach. -->

# EmotiSpeak Coach – High-Level Design (HLD)

Goal:
- Describe the overall system behavior, components, and integrations at a level suitable for architects and senior engineers.

Requirements:
- Sections:
  - Introduction and scope
  - Functional overview (core flows: auth, child management, practice sessions, ASR utterances, stars/rewards)
  - Non-functional requirements (performance, security, privacy, reliability)
  - System architecture (summarize from architecture-overview.md)
  - Key components and responsibilities:
    - Backend (API, services, DbContext, ASR abstraction)
    - Frontend (PWA routes/pages, theming, celebration UX)
    - Data storage (PostgreSQL schema, ExtraMetadataJson usage)
    - ASR integration modes
  - External dependencies (Postgres, possible Azure Speech)
- Explicitly mention:
  - Age-aware theming and child-centric UX
  - Pilot-study-focused logging (latency, attempt index, stars, adherence)
  - Boundaries: practice tool, not diagnostic.
```

## 3. Low-Level Design

Create `docs/lld-backend-core.md` with the following prompt:

```text
<!-- GitHub Copilot: Create a Low-Level Design (LLD) document for the backend. -->

# EmotiSpeak Coach – Backend Low-Level Design (Core Services)

Goal:
- Capture detailed design for core backend services and data structures.

Requirements:
- Focus on:
  - Entities: User, Child, SoundTarget, Word, Session, Utterance.
  - Services: AuthService, ChildService, SessionService, UtteranceService, AsrUtteranceService, AzureAsrService.
- For each entity:
  - Table/field description (name, type, constraints, indexes).
- For each service:
  - Methods, inputs/outputs, main logic, and key invariants.
- Include:
  - How StarsEarned and TotalStars are calculated and updated.
  - How ExtraMetadataJson is structured and used for latency/attemptIndex.
  - Error handling and validation (session ownership checks, etc.).
```

## 4. Functional Requirements

Create `docs/requirements-functional.md` with the following prompt:

```text
<!-- GitHub Copilot: Generate a functional requirements spec for the MVP. -->

# EmotiSpeak Coach – Functional Requirements (MVP)

Goal:
- List functional requirements for the current MVP (as implemented).

Requirements:
- Organize by feature:
  - User management, authentication.
  - Child profiles and age storage.
  - SoundTarget and Word management.
  - Practice sessions and utterances.
  - ASR-based scoring (DevEcho mode).
  - Stars/rewards and summaries.
  - Info page and disclaimers.
- Each requirement:
  - Unique identifier (FR-XX).
  - Short description.
  - Pre-conditions and post-conditions where relevant.
```

## 5. Non-Functional Requirements

Create `docs/requirements-nonfunctional.md` with the following prompt:

```text
<!-- GitHub Copilot: Generate non-functional requirements for the system. -->

# EmotiSpeak Coach – Non-Functional Requirements

Goal:
- Document non-functional requirements relevant to performance, security, privacy, and maintainability.

Requirements:
- Cover:
  - Performance (expected scale for pilot, latency expectations for ASR calls, UI responsiveness).
  - Security (JWT auth, HTTPS, secrets, minimal PHI, HIPAA considerations).
  - Privacy (no diagnosis, clear disclaimers, data minimization).
  - Reliability and recoverability (DB backups, error handling).
  - Observability (logging, audit trails).
```

## 6. Suggested extension areas

Use the same `Goal` + `Requirements` pattern for future documentation such as:
- test plans
- deployment runbooks
- data export procedures
- incident response notes
- pilot analytics reporting
