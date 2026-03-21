# EmotiSpeak Coach – Non-Functional Requirements

## 1. Goal

Document non-functional requirements for performance, security, privacy, reliability, maintainability, and observability for MVP and pilot use.

## 2. Performance

- NFR-01: The UI shall remain responsive during practice flow interactions on typical consumer devices.
- NFR-02: ASR utterance submissions shall return feedback within pilot-acceptable latency for short sessions.
- NFR-03: Backend session/utterance writes shall handle pilot-scale load (roughly 10-20 children with repeated weekly sessions).
- NFR-04: Word and sound list retrieval shall be efficiently queryable and ordered.

## 3. Security

- NFR-05: Protected APIs shall require JWT bearer authentication.
- NFR-06: Sensitive secrets (DB credentials, JWT signing keys, Azure keys) shall not be hardcoded in source.
- NFR-07: Authorization checks shall enforce caregiver ownership boundaries for child/session resources.
- NFR-08: Transport should be HTTPS in deployed environments.

## 4. Privacy and Compliance Posture

- NFR-09: The system shall follow data-minimization principles and avoid unnecessary PHI collection.
- NFR-10: The application shall clearly disclose that it is a practice tool, not a diagnostic device.
- NFR-11: Pilot exports should support de-identification or pseudonymization workflows.
- NFR-12: Privacy and data-use language shall be parent/clinician understandable.

## 5. Reliability and Recoverability

- NFR-13: Critical multi-entity updates (utterance + session + child rewards) shall be transactional.
- NFR-14: Backend APIs shall return deterministic error responses for invalid or unauthorized operations.
- NFR-15: Database backup strategy shall be defined before multi-family pilot deployment.
- NFR-16: Migration-based schema evolution shall be used to preserve data integrity across releases.

## 6. Observability

- NFR-17: Backend logs shall capture request failures and validation exceptions for diagnosis.
- NFR-18: Pilot-related metrics should be extractable from persisted fields and utterance metadata.
- NFR-19: ASR mode and integration behavior should be traceable by configuration and logs.

## 7. Maintainability and Extensibility

- NFR-20: ASR provider behavior shall be abstracted behind `IAsrService`.
- NFR-21: Switching between DevEcho and Azure modes should be configuration-driven.
- NFR-22: Service and DTO boundaries shall support incremental feature additions without endpoint rewrites.
- NFR-23: Documentation artifacts (architecture, HLD, LLD, requirements, SOPs) shall be versioned in repository.

## 8. Usability and Accessibility Considerations

- NFR-24: The UX shall remain child-friendly and age-adaptive for ages 4-10.
- NFR-25: Session interactions should remain simple with minimal on-screen cognitive load.
- NFR-26: Parent and clinician guidance/disclaimer text shall be easily discoverable from entry screens.

## 9. Pilot-Readiness Constraints

- NFR-27: Metrics needed for pilot analysis should be available, including attempts, accuracy, stars, latency, and attempt index.
- NFR-28: The system shall support practical home-use session cadence (short sessions, multiple times per week).
- NFR-29: The product boundary shall remain explicit: supports therapy workflow, does not replace professional diagnosis or treatment decisions.
