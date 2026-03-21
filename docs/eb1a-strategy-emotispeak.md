# EB‑1A Strategy – EmotiSpeak Coach

## 1. High-level narrative

Objective: Build a strong EB‑1A "extraordinary ability" case as a software engineer by demonstrating **original contributions of major significance** in AI‑supported pediatric speech therapy, documented through patents, publications, and real-world adoption.[web:185][web:186][web:188][web:191][web:194]

Core contribution: EmotiSpeak Coach – an emotion‑aware home speech practice platform for children aged 4–10 that combines:
- Age-aware, child-friendly UX tailored to developmental stages
- Structured articulation practice (sound → words → sessions → utterances)
- Data collection for AI-driven articulation scoring and engagement modeling
- Planned emotion-aware adaptation (future phase)

This positions the work at the intersection of:
- AI + digital health
- Pediatric speech therapy
- Human-computer interaction for children[web:42][web:174][web:184][web:186]

---

## 2. Technical assets supporting EB‑1A

### 2.1 Production-grade system (current MVP)

**Backend:**
- ASP.NET Core Web API with PostgreSQL
- Entities: User, Child, SoundTarget, Word, Session, Utterance
- Features:
  - Secure JWT auth, password hashing, secrets management
  - Full practice lifecycle: child → sound → words → session → utterances → summaries
  - Data schema designed for articulation accuracy, adherence, and engagement metrics[web:68][web:132][web:187][web:193]
  - Accuracy-based star rewards implemented as a performance-linked engagement metric:
    - Per-session rewards (`Session.StarsEarned`)
    - Per-child cumulative rewards (`Child.TotalStars`)
  - System now logs per-utterance accuracy and per-session/per-child rewards for analytics and study outcomes

**Frontend:**
- React + Vite PWA, installable on desktop, offline-capable
- Age-aware theming (4–6 vs 7–10) with adaptive colors, typography, and mascot usage
- Child-friendly practice flow with progress bar, celebratory animations, and focused layout[web:170][web:171][web:175][web:178][web:180][web:181]

This provides "evidence of a leading/critical role" in a technically complex, socially impactful project.[web:188][web:191][web:194][web:195]

### 2.2 Planned AI components (to be implemented)

- Articulation scoring:
  - Integrate speech recognition (ASR), fine-tuned for pediatric/atypical speech
  - Per-utterance phoneme-level accuracy, confidence, and error patterns[web:42][web:47][web:186][web:187]

- Engagement / "emotion" signals:
  - Behavioral signals: latency, error streaks, session drop-offs
  - Future: audio prosody / optional camera for multi-modal engagement indicators[web:28][web:29][web:34][web:37][web:184][web:192]

- Adaptive practice policy:
  - Adjust word difficulty, session length, and prompts based on performance + engagement
  - Reward structure via stars, progress, and supportive feedback (stars metric now implemented)

These will underpin both patent claims and publications.

---

## 3. Publication roadmap (for international journal/conference)

### Phase A – Pilot study (N = ~10–20 children)

- Study design:
  - Population: children 4–10 with articulation goals
  - Duration: 4–8 weeks home practice with EmotiSpeak Coach
  - Outcomes:
    - App metrics: utterance accuracy, attempts per session, stars earned, adherence
    - Clinical metrics: pre/post SLP ratings using standard articulation measures[web:184][web:185][web:190]

- Data collection (from current system and planned enhancements):
  - Utterance: WordId, SoundTargetId, AccuracyScore, Confidence, latency, retries
  - Session: StarsEarned, TotalAttempts, AvgAccuracy, end state (completed / early exit)

- Target venues:
  - HCI / digital health / telepractice conferences and journals focusing on AI in children's services[web:42][web:174][web:184][web:186]

### Phase B – AI + emotion-aware adaptation study

- Once ASR and engagement models are integrated:
  - Compare:
    - Baseline EmotiSpeak (no adaptation)
    - Emotion/engagement-aware EmotiSpeak (adaptive difficulty and breaks)
  - Measure: adherence, frustration indicators, learning gains[web:28][web:29][web:31][web:42][web:184]

---

## 4. EB‑1A criteria mapping

### 4.1 Original contributions of major significance

Evidence to build:
- Patent(s) describing:
  - Multi-modal emotion/engagement-aware speech practice system
  - Age-adaptive UX + AI-driven articulation scoring + adaptive policy[web:191][web:194]

- Publications:
  - At least 1–2 peer-reviewed papers on EmotiSpeak and clinical/usage outcomes[web:184][web:185][web:186]

- Adoption / impact:
  - Usage metrics (number of children, sessions, utterances)
  - SLP testimonials / letters about clinical usefulness[web:184][web:185][web:193]

### 4.2 Authorship of scholarly articles

- Planned outputs:
  - Pilot study paper
  - Methods/architecture paper on EmotiSpeak's AI/UX design[web:42][web:184][web:174]

### 4.3 Leading/critical role

- Document your role as:
  - Architect and lead developer for backend, frontend, data model, and AI design
  - Founder/technical lead of EmotiSpeak Coach project[web:188][web:191][web:195]

---

## 5. Documentation to maintain as we build

- System design doc (updated as features evolve)
- Data dictionary for all logged metrics
- Change log for key ML/UX improvements
- Study protocols and IRB/ethics approvals when applicable
- Testimonials / letters from SLP collaborators
