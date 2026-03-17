EmotiSpeak Coach – Phase 1 MVP Spec

1. Problem
Children aged 4–10 with articulation difficulties are asked to practice at home, but practice is often boring, inconsistent, or done incorrectly.

Parents usually cannot judge whether the child is producing sounds correctly or making progress over time.

Speech‑language pathologists (SLPs) have limited visibility into home practice quality and adherence between sessions.

As a result, therapy progress can be slower than necessary, and children may become frustrated or shut down during practice.

2. Users & Devices
Primary child user:

Age 4–10, practicing articulation drills at home.

Primary adult user:

Parent or caregiver who starts sessions and checks progress.

Future professional user (later phase):

SLP who wants a simple view of a child’s home practice.

Devices (Phase 1):

First client: responsive web app (desktop/laptop/tablet browser).

Later clients: native iOS/Android apps reusing the same backend.

3. Phase‑1 Scope – Must Have
Child experience (core loop):

Child/parent opens EmotiSpeak Coach in a browser and selects the child profile.

Child chooses a single target sound for Phase 1 (e.g., /r/).

System presents a series of words/pictures for that sound (e.g., “rabbit,” “red,” “car”).

For each word:

Show large picture + text, play a clear model pronunciation.

Child taps a record button, speaks the word, and stops recording.

System calls ASR, compares result to target word, and calculates a simple accuracy score.

Child sees immediate feedback:

“Great job!” with a star for sufficiently accurate attempts.

“Let’s try again” with a simple hint if accuracy is low.

A session consists of a small set of words (e.g., 8–12 attempts) and then a simple summary screen (stars earned, words practiced).

Parent experience:

Parent can select the child profile and view:

Number of sessions per week.

Average accuracy per session over time (simple line or bar chart).

Parent can see a short explanation:

“This app supports practice only and does not provide diagnosis or replace an SLP.”

Backend behavior:

Store each session with: child, date, duration, number of attempts, average accuracy.

Store each utterance with: target word, recognized text, accuracy score, timestamp, and a reference to audio if stored.

Implement a simple behavior‑based engagement proxy (for later emotion features):

Track consecutive low‑accuracy attempts and long response times (just log for now).

Security & privacy basics:

Email/password or OTP‑based parent login (single adult account per family in Phase 1).

Each child represented as a profile under the parent account (only initials or nickname).

Clear statement in app and docs: this is a practice tool, not a medical device or diagnostic tool.

4. Explicitly Out of Scope for Phase 1
No camera/video‑based emotion detection (no facial analysis).

No complex emotion model; only simple logging of basic engagement signals (e.g., error streaks, timeouts).

No clinical diagnosis or automated labeling of disorders.

No full SLP portal with caseload management, templates, or billing.

No multi‑language support; Phase 1 focuses on a single language (e.g., English) and one primary sound target.

5. Initial Tech Choices
Backend:

Framework: ASP.NET Core Web API.

Database: PostgreSQL.

Hosting: any cloud/IaaS you are comfortable with (to be detailed later).

Client:

First client: responsive web app (e.g., React/Vue, mobile‑friendly).

Microphone access via browser APIs (Web Audio / MediaDevices).

AI / external services:

ASR: start with a generic cloud ASR API or browser ASR where available.

Accuracy logic:

Compare recognized text to expected word; basic normalization (case, punctuation).

Compute a simple correctness/score metric (e.g., 0 or 1 for Phase 1, or 0–100).

No custom ML models in Phase 1; focus on wiring and UX.

6. Future Phases (Brief)
Phase 2:

Multiple sounds, more words, basic emotion‑aware adaptation from behavior signals (e.g., automatically dropping difficulty after repeated errors).

Phase 3:

Multimodal emotion engine (audio prosody, optional camera), SLP dashboard, more advanced analytics.

Preparation of study design and data collection pipeline for publication and patent.