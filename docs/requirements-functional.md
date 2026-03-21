# EmotiSpeak Coach – Functional Requirements (MVP)

## 1. Goal

List functional requirements for the current MVP implementation.

## 2. User Management and Authentication

- FR-01: The system shall allow caregivers to register with email and password.
- FR-02: The system shall authenticate caregivers and issue JWT access tokens.
- FR-03: The system shall require valid JWT for protected APIs.
- FR-04: The system shall provide a current-user endpoint for authenticated identity checks.

## 3. Child Profiles and Age Storage

- FR-05: The system shall allow authenticated caregivers to create child profiles.
- FR-06: The system shall store child nickname and optional age.
- FR-07: The system shall list only children owned by the authenticated caregiver.
- FR-08: The frontend shall apply age-aware theming based on stored child age.

## 4. SoundTarget and Word Management

- FR-09: The backend shall expose active sound targets for practice selection.
- FR-10: The backend shall expose ordered active words for a selected sound target.
- FR-11: The frontend shall load practice words from backend APIs rather than hard-coded lists.

## 5. Practice Sessions and Utterances

- FR-12: The system shall allow starting a session for a child and sound target.
- FR-13: The system shall allow ending a session and returning summary metrics.
- FR-14: The system shall record utterances for active sessions only.
- FR-15: The system shall validate ownership before session or utterance operations.

## 6. ASR-Based Scoring (DevEcho Mode)

- FR-16: The practice screen shall capture microphone audio for utterance attempts.
- FR-17: The frontend shall send audio and context to `/api/asr/utterances`.
- FR-18: The ASR service shall return recognized text, confidence, and accuracy score.
- FR-19: In DevEcho mode, the ASR implementation shall support deterministic local behavior for pipeline validation.

## 7. Stars, Rewards, and Summaries

- FR-20: The system shall assign stars based on accuracy thresholds.
- FR-21: The system shall accumulate stars per session (`StarsEarned`).
- FR-22: The system shall accumulate stars per child (`TotalStars`).
- FR-23: The frontend shall display stars during a session and in summary views.
- FR-24: The children list shall display cumulative stars per child.

## 8. Metadata and Pilot-Focused Logging

- FR-25: Each ASR utterance submission shall include optional latency (`latencyMs`).
- FR-26: Each ASR utterance submission shall include optional attempt index for current word (`attemptIndexForWord`).
- FR-27: The backend shall store utterance metadata in `ExtraMetadataJson` for analysis.

## 9. Info Page and Disclaimers

- FR-28: The app shall provide parent-friendly onboarding content explaining intended use.
- FR-29: The app shall provide explicit non-diagnostic disclaimer text.
- FR-30: The app shall provide SLP-facing overview content describing metric interpretation boundaries.

## 10. Requirement Pre/Post Conditions (Representative)

- FR-12 Preconditions:
  - caregiver authenticated
  - selected child belongs to caregiver
  - selected sound target is active
- FR-12 Postconditions:
  - session created with started timestamp
  - attempts and stars initialized

- FR-17 Preconditions:
  - caregiver authenticated
  - active session exists
  - valid word and audio payload provided
- FR-17 Postconditions:
  - utterance persisted with score and metadata
  - session and child rewards/aggregates updated

- FR-13 Preconditions:
  - caregiver authenticated
  - session belongs to caregiver's child
- FR-13 Postconditions:
  - session ended timestamp set
  - summary returns attempts, avg accuracy, and stars
