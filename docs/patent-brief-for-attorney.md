## EmotiSpeak Coach – Patent Brief for Attorney

### 1. Working title

Emotion‑aware, age‑adaptive speech therapy practice system for children with AI‑supported articulation scoring and engagement‑aware adaptation.

### 2. Problem and context (non‑confidential summary)

Children with articulation disorders are asked to practice speech at home, but:

- Parents can't reliably judge correctness or progress.
- Existing apps are often generic, not tuned for atypical child speech, and not designed specifically for home articulation practice.
- Most tools do not adapt to the child's age, engagement level, or frustration, which can lead to shutdown and poor adherence.

### 3. Core technical idea (what's new)

EmotiSpeak Coach is a system that:

1. Provides an **age‑adaptive, child‑friendly interface** for articulation practice at home (ages 4–10).
2. Structures practice as **sound → words → sessions → utterances**, logging detailed data (accuracy, timing, retries).
3. Uses a multi‑signal notion of **engagement/stress** (and in future, multi‑modal AI) to adapt the experience in real time.
4. Is designed to support **AI‑based articulation scoring** and **emotion/engagement‑aware adaptation**, not just static worksheets or generic drills.

High‑level novelty:

- Combining age‑adaptive UX, detailed articulation/engagement logging, and an adaptation policy tailored to pediatric speech practice (rather than generic learning apps or general sentiment analysis).
- Future multi‑modal model for engagement that is constrained and tuned for therapeutic contexts.

### 4. Current implementation (already built)

Backend (currently running):

- ASP.NET Core Web API with PostgreSQL.
- Entities: `User`, `Child`, `SoundTarget`, `Word`, `Session`, `Utterance`.
- Capabilities:
  - Parent accounts and child profiles with minimal PHI.
  - Sound targets (/r/, /s/, /l/…) and associated word lists (`Word` entity) with optional pictures.
  - Session lifecycle: start session → present sequence of words → record each utterance with target word, recognized text, accuracy score, metadata → end session and compute summary metrics.

Frontend:

- React + Vite Progressive Web App, installable on desktop (PWA) and usable offline for UI.
- Age‑adaptive theming:
  - Ages 4–6: brighter colors, larger fonts, more playful mascot and animations.
  - Ages 7–10: slightly muted colors, more "coach‑like" visuals, fewer animations.
- Practice UX:
  - Focused layout (single word + image card, progress bar, one main "Speak/Next" button).
  - Small per‑attempt celebrations (floating emoji) and a single end‑of‑session confetti/banner.

Data captured (today):

- **Utterance:** SoundTargetId, WordId, target text, recognized text (simple for now), accuracy score, confidence (optional), timestamp, extra metadata (JSON) for latency and engagement signals.
- **Session:** ChildId, SoundTargetId, start/end time, total attempts, average accuracy.

This foundation is in production‑quality code and already supports full end‑to‑end practice sessions.

### 5. Planned AI and engagement features (to be covered in claims)

These are not fully implemented yet but are in the technical plan:

1. **Articulation scoring engine**
   - Integrate speech recognition (ASR) tuned for pediatric / disordered speech.
   - Compute phoneme‑level accuracy and error patterns for each utterance, beyond generic word‑level correctness.

2. **Engagement / "emotion" engine**
   - Use behavioral signals (latency, error streaks, early exits) from existing logging.
   - Later, add audio prosody (pitch, energy) and, with consent, basic facial cues (camera) to estimate engagement/stress in a therapy‑specific way.

3. **Adaptation policy**
   - Use age, articulation performance, and engagement to adapt in real time:
     - Which words/sounds to present next.
     - Session length and micro‑breaks.
     - Intensity/type of rewards (stars, animations, prompts).
   - Goal: maintain engagement while progressing articulation goals, especially for kids prone to frustration.

4. **Stars/rewards and analytics** (coming next):
   - Per‑utterance and per‑session stars (points) based on accuracy thresholds.
   - Child‑level stats (TotalStars, TotalSessions, streaks) for motivation and research metrics.

### 6. Example embodiment (narrative)

Example 1 – 5‑year‑old child, /r/ practice:

- Parent sets up a 5‑year‑old profile. The system applies a "little kid" theme (bright colors, big fonts, playful mascot).
- Parent chooses the /r/ sound. Backend returns 8–10 `Word`s (rabbit, rocket, rain, etc.) with images.
- For each word, the child sees a large picture + word, taps "Speak," and says it.
- The system logs the utterance, computes an accuracy score, and (later) detects articulation errors.
- When accuracy is high, a small emoji floats up; at the end of the set, a brief confetti animation and "Great work!" summary appear.
- Over time, the system will use performance + engagement metrics to adjust number of words, difficulty, and rewards.

Example 2 – 9‑year‑old child, /s/ practice:

- A 9‑year‑old profile triggers the "big kid" theme (calmer colors, fewer animations).
- Practice flow is the same, but visuals and feedback feel less "babyish" while still providing AI‑driven scoring and adaptive difficulty.

### 7. What we'd like to patent (at a high level)

We're looking for claim coverage around:

1. A **computer‑implemented system** that:
   - Maintains a structured schema of sounds, words, sessions, and utterances for pediatric speech practice.
   - Provides an **age‑adaptive visual interface** for children, where UI appearance and feedback patterns are driven by stored age data.
   - Captures rich utterance and session data (accuracy, timing, retries) to support AI‑based articulation scoring and engagement modeling.

2. A method for **engagement‑aware adaptation** of speech practice in children that:
   - Computes engagement/stress scores from behavioral and multi‑modal signals during practice (e.g., latency, error streaks, prosody, optional facial cues).
   - Dynamically adjusts practice content, pacing, and rewards to optimize both engagement and articulation progress in a therapeutic context.

3. Various embodiments, including:
   - PWA implementation with offline capability and local‑to‑cloud synchronization.
   - Multi‑language support for future expansion.
   - Integration with SLP dashboards for clinician oversight.

### 8. Materials we can provide you

We can share (under NDA):

- System architecture diagrams (backend + frontend + planned AI pipeline).
- Database schema and entity definitions.
- Screenshots / screen recordings of current app behavior.
- Design documents describing planned ASR integration, engagement features, and adaptation policy.
- Future: de‑identified usage data and pilot study protocol once kids/SLPs start using the system.
