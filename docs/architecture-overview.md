# EmotiSpeak Coach – Architecture Overview

## Goal

Document the current production-ish architecture for EmotiSpeak Coach with diagrams and component responsibilities.

## System Context

EmotiSpeak Coach is a home-practice companion for pediatric articulation therapy, built as:
- Frontend: React + Vite PWA
- Backend: ASP.NET Core Web API
- Persistence: EF Core + PostgreSQL
- ASR abstraction: `IAsrService` with `DevEcho` mode now and `Azure` mode planned

## Component Diagram

```mermaid
graph TD
    User[Parent / Child]
    Browser[React + Vite PWA\n(Login, Children, Practice, Info)]
    API[ASP.NET Core API\nControllers + Services]
    ASR[IAsrService\nAzureAsrService]
    DB[(PostgreSQL\nUsers, Children, Sounds, Words, Sessions, Utterances)]
    Config[Configuration\nAsr:Mode, JWT, DB, Secrets]
    FutureAzure[Azure Speech-to-Text\nFuture External Mode]

    User --> Browser
    Browser -->|HTTPS JWT| API
    API --> DB
    API --> ASR
    ASR --> Config
    ASR -->|Mode=Azure| FutureAzure
```

## ASR Pipeline Sequence

```mermaid
sequenceDiagram
    participant P as PracticePage (PWA)
    participant C as AsrController
    participant S as AsrUtteranceService
    participant A as IAsrService (AzureAsrService)
    participant D as PostgreSQL

    P->>C: POST /api/asr/utterances\n(sessionId, wordId, targetWord, audioBase64, latencyMs, attemptIndex)
    C->>S: CreateFromAudioAsync(userId, request)
    S->>S: Validate session ownership + active word
    S->>A: TranscribeAndScoreAsync(audioBytes, targetWord)
    alt Asr:Mode=DevEcho or Azure config missing
        A-->>S: recognizedText=targetWord, confidence=1.0, accuracyScore=100
    else Asr:Mode=Azure (future)
        A->>A: Call Azure Speech API/SDK
        A-->>S: recognizedText + confidence + computed score
    end
    S->>S: Compute stars from accuracy
    S->>D: Insert Utterance (with ExtraMetadataJson)
    S->>D: Update Session (attempts, avgAccuracy, stars)
    S->>D: Update Child totalStars
    S-->>C: AsrUtteranceResponse
    C-->>P: accuracy, recognizedText, timestamps
```

## Data Flow Model

```mermaid
graph LR
    U[User] --> CH[Child]
    CH --> SE[Session]
    ST[SoundTarget] --> WD[Word]
    ST --> SE
    SE --> UT[Utterance]
    WD -. referenced by .-> UT
```

## Major Components and Responsibilities

## Frontend (React + Vite PWA)
- Handles parent auth, child selection, and guided practice UX.
- Captures mic audio in PracticePage and submits ASR utterance payloads.
- Displays immediate feedback: recognized text, stars, session summary, celebration UI.

## Backend API (ASP.NET Core)
- Enforces JWT-authenticated access and user ownership boundaries.
- Orchestrates domain flows: auth, children, sounds/words, sessions, utterances, ASR submission.
- Applies validation and error handling for session lifecycle and utterance recording.

## Application Services + ASR Abstraction
- `AsrUtteranceService` validates request context and writes utterance/session/child reward updates atomically.
- `IAsrService` isolates speech provider details from business logic.
- `AzureAsrService` uses config mode toggle (`DevEcho` now, `Azure` next) to switch behavior without API contract changes.

## Data Layer (EF Core + PostgreSQL)
- Persists normalized entities: User, Child, SoundTarget, Word, Session, Utterance.
- Uses constraints, defaults, and relational rules for integrity.
- Stores engagement metadata in `Utterance.ExtraMetadataJson` (latency, attempt index, etc.).

## Configuration and Modes

ASR behavior is controlled via configuration:
- `Asr:Mode = DevEcho` for local development and UX hardening.
- `Asr:Mode = Azure` for future external ASR integration.

This design keeps mode switching mostly configuration-driven and avoids rewrites to controllers, DTOs, or frontend flow.

## Architectural Boundaries

- EmotiSpeak Coach is a home-practice companion.
- It provides objective logs and supportive feedback, not diagnosis.
- Clinical decisions remain with licensed speech-language pathologists.
