# EmotiSpeak Coach – High-Level Design (HLD)

## 1. Introduction and Scope

EmotiSpeak Coach is an AI-ready home-practice platform for pediatric articulation support (ages 4-10). This HLD describes current MVP behavior and key integration points, including ASR abstraction, stars/rewards, and pilot-oriented logging.

Scope includes:
- Parent/caregiver authentication
- Child profile management
- Sound/word practice sessions
- ASR-based utterance submission (DevEcho mode now)
- Rewards and progress summaries
- Parent/SLP info and disclaimers

## 2. Functional Overview

Core flows:
1. Authentication
- Parent registers/logs in and receives JWT.
- JWT is used by frontend for authenticated API calls.

2. Child management
- Parent creates child profile (nickname + age).
- Age drives age-aware theming in UI.

3. Practice sessions
- Parent selects child and starts session for a sound target.
- Frontend loads sound-linked words from backend.
- Child performs utterance attempts word by word.

4. ASR utterances
- Practice screen records audio and calls `/api/asr/utterances`.
- Backend validates ownership/session/word, computes ASR result and score.
- Utterance row is stored with metadata (latency, attempt index, device context).

5. Stars and rewards
- Accuracy is mapped to stars.
- Session stars and cumulative child stars are updated and surfaced in UI.

6. Informational safeguards
- Login and info flows include non-diagnostic disclaimers.
- App positioning is explicitly “practice companion, not diagnosis.”

## 3. Non-Functional Requirements (Summary)

- Performance:
  - Responsive UI during short session loops.
  - Efficient session and utterance writes for pilot-scale usage.

- Security:
  - JWT auth on protected endpoints.
  - Secrets kept out of source control.
  - Ownership checks on child/session resources.

- Privacy:
  - Minimal PHI design philosophy.
  - Explicit non-diagnostic communication.
  - Pilot data can be de-identified for analysis.

- Reliability:
  - Transaction-based updates for utterance/session/child reward consistency.
  - Validation and graceful API errors.

## 4. System Architecture

See [docs/architecture-overview.md](docs/architecture-overview.md) for detailed diagrams.

High-level stack:
- Frontend: React + Vite PWA
- Backend: ASP.NET Core Web API with service layer
- Persistence: PostgreSQL via EF Core
- ASR integration: mode-based `IAsrService` abstraction

## 5. Key Components and Responsibilities

## Backend
- Controllers expose auth/children/sound/session/utterance/ASR endpoints.
- Services enforce domain rules and security checks.
- `AsrUtteranceService` handles metadata logging and reward updates.
- `AzureAsrService` supports `DevEcho` and future `Azure` mode.

## Frontend
- Routes/pages: login, register, children, practice, info.
- Practice UX includes age-aware visuals, stars, celebrations, and feedback.
- Audio capture integrated into attempt workflow.

## Data Storage
- PostgreSQL schema: User, Child, SoundTarget, Word, Session, Utterance.
- `ExtraMetadataJson` stores pilot-focused interaction details, including latency and attempt index.

## ASR Integration Modes
- `DevEcho`: deterministic local mode for product hardening and pipeline testing.
- `Azure`: future external speech integration using config and secrets.

## 6. External Dependencies

- PostgreSQL (local now, cloud-capable later)
- Future Azure Speech resource (for external ASR mode)
- Browser media APIs for microphone capture in PWA

## 7. Pilot and Clinical Positioning

The current system is designed to collect pilot-ready operational data while preserving clinical boundaries:
- Collects practice quantity/quality indicators (accuracy, stars, adherence, latency, attempt patterns).
- Supports age-aware engagement UX for young users.
- Does not diagnose and does not independently recommend treatment.

## 8. Risks and Next Iterations

- Replace DevEcho with live Azure ASR integration.
- Expand export/report workflows for pilot analytics.
- Strengthen observability around ASR latency and failure modes.
- Add formal operational runbooks and test plans aligned with pilot execution SOPs.
