# EmotiSpeak Coach – Backend Low-Level Design (Core Services)

## 1. Goal

Capture detailed design for core backend entities and services powering auth, practice sessions, ASR utterances, and rewards.

## 2. Entity Design

## 2.1 User
- Fields:
  - `Id` (Guid, PK)
  - `Email` (citext, required, unique)
  - `PasswordHash` (required)
  - `CreatedAtUtc`, `UpdatedAtUtc`
- Constraints/Indexes:
  - unique index on email
- Relationships:
  - one user to many children

## 2.2 Child
- Fields:
  - `Id` (Guid, PK)
  - `UserId` (FK)
  - `Nickname` (required, max 100)
  - `AgeYears` (nullable int)
  - `TotalStars` (int, default 0, non-negative)
  - `CreatedAtUtc`, `UpdatedAtUtc`
- Constraints/Indexes:
  - index on `UserId`
  - check constraint `TotalStars >= 0`
- Relationships:
  - child belongs to one user
  - child has many sessions

## 2.3 SoundTarget
- Fields:
  - `Id` (Guid, PK)
  - `Code` (required, max 20)
  - `DisplayName` (required, max 100)
  - `Description` (nullable, max 500)
  - `IsActive` (required)
  - `CreatedAtUtc`, `UpdatedAtUtc`
- Relationships:
  - sound target has many words

## 2.4 Word
- Fields:
  - `Id` (Guid, PK)
  - `SoundTargetId` (FK)
  - `Text` (required, max 100)
  - `ImageUrl` (nullable, max 512)
  - `SortOrder` (default 0)
  - `IsActive` (default true)
  - `CreatedAtUtc`, `UpdatedAtUtc`
- Constraints/Indexes:
  - index on `(SoundTargetId, SortOrder)`
- Relationships:
  - many words to one sound target

## 2.5 Session
- Fields:
  - `Id` (Guid, PK)
  - `ChildId` (FK)
  - `SoundTargetId` (FK)
  - `StartedAtUtc`, `EndedAtUtc`
  - `DeviceType` (nullable, max 50)
  - `AvgAccuracy` (nullable double)
  - `TotalAttempts` (int)
  - `StarsEarned` (int, default 0, non-negative)
  - `CreatedAtUtc`, `UpdatedAtUtc`
- Constraints/Indexes:
  - index on `ChildId`
  - check constraint `StarsEarned >= 0`
- Relationships:
  - session belongs to child and sound target
  - session has many utterances

## 2.6 Utterance
- Fields:
  - `Id` (Guid, PK)
  - `SessionId` (FK)
  - `TargetWord` (required, max 100)
  - `RecognizedText` (required, max 200)
  - `AccuracyScore` (0-100)
  - `Confidence` (nullable, 0-1)
  - `CreatedAtUtc`
  - `AudioUrl` (nullable, max 2048)
  - `ExtraMetadataJson` (jsonb)
- Constraints:
  - `AccuracyScore` range check
  - `Confidence` range check when present
- Metadata structure (current usage):
  - `WordId`
  - `LatencyMs`
  - `AttemptIndexForWord`
  - `DeviceType`
  - `ClientTimestampUtc`
  - `AudioBytesLength`
  - `Source`

## 3. Service Design

## 3.1 AuthService
- Purpose:
  - register/login user and issue JWT via token service
- Key methods:
  - register
  - login
  - get current user
- Invariants:
  - email uniqueness
  - password hash, not plaintext

## 3.2 ChildService
- Purpose:
  - CRUD-ish child profile operations and summary retrieval
- Key methods:
  - create child
  - list children
  - get child summary
- Invariants:
  - user can only access own children

## 3.3 SessionService
- Purpose:
  - start/end sessions and expose summaries
- Key methods:
  - `StartSessionAsync`
  - `EndSessionAsync`
  - `GetSessionsForChildAsync`
- Invariants:
  - child ownership check
  - sound target must be active
  - summary includes attempts, avg accuracy, stars

## 3.4 UtteranceService
- Purpose:
  - non-ASR utterance recording path
- Key methods:
  - create utterance
- Invariants:
  - ownership and active session validation
  - score/confidence validation

## 3.5 AsrUtteranceService
- Purpose:
  - primary audio-driven utterance recording pipeline
- Key methods:
  - `CreateFromAudioAsync(userId, AsrUtteranceRequest)`
- Main logic:
  1. Validate target word and audio payload
  2. Validate session ownership and session active state
  3. Validate word belongs to session sound target
  4. Decode base64 audio bytes
  5. Call `IAsrService.TranscribeAndScoreAsync`
  6. Build metadata JSON and insert utterance
  7. Calculate and apply stars (`StarScoring`)
  8. Update session aggregate fields (attempts, avg accuracy, stars)
  9. Update child cumulative stars
  10. Commit transaction and return response
- Key invariants:
  - all updates occur in one transaction
  - reward and aggregate fields stay consistent with utterance writes

## 3.6 AzureAsrService (implements IAsrService)
- Purpose:
  - isolate ASR provider behavior from application logic
- Modes:
  - `DevEcho`: deterministic local development mode
  - `Azure`: future external call mode (currently TODO fallback path)
- Inputs/outputs:
  - input: `audioBytes`, `targetWord`
  - output: `AsrResult(RecognizedText, Confidence, AccuracyScore)`

## 4. Stars and Reward Logic

`StarScoring.GetStarsForAccuracy(accuracyScore)`:
- `>= 90` -> 2 stars
- `>= 70` -> 1 star
- else -> 0 stars

Update behavior per ASR utterance:
- Add stars to `Session.StarsEarned`
- Add stars to `Child.TotalStars`
- Persist alongside utterance insert

## 5. Error Handling and Validation

- Missing or invalid request fields -> `InvalidOperationException` mapped to 400
- Unauthorized or non-owned resources -> `KeyNotFoundException` mapped to 404
- Invalid audio base64 -> `InvalidOperationException`
- Ended session write attempt -> `InvalidOperationException`
- Database-level constraints provide final guardrails for score/reward ranges

## 6. Security and Ownership Boundaries

- All relevant controllers/actions are JWT-protected.
- User id extracted from token claims.
- Ownership checks enforced in service layer (session/child scoping).
- App positioning remains home-practice companion, not diagnostic workflow engine.
