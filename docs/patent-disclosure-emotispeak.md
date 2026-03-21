# EmotiSpeak Coach – Technical Disclosure (Draft)

## 1. Title

Emotion-aware, age-adaptive speech therapy practice system for children with AI-supported articulation scoring and engagement-aware adaptation.

## 2. Technical field

This invention relates to computer-implemented systems for pediatric speech therapy practice, particularly to systems that:
- Deliver structured articulation exercises to children at home
- Analyze speech attempts to produce accuracy metrics
- Detect engagement and frustration through behavioral and multi-modal signals
- Adapt the therapy experience in real time based on age, performance, and engagement[web:28][web:29][web:34][web:184][web:186]

## 3. Background

- Many children with articulation disorders require consistent home practice between therapy sessions.
- Conventional paper-based worksheets and generic apps do not:
  - Provide accurate feedback on articulation correctness
  - Adjust difficulty based on engagement/frustration
  - Offer age-appropriate UX that grows with the child[web:41][web:42][web:174][web:177][web:180]

Existing digital speech therapy tools often:
- Use generic ASR not tuned for atypical child speech
- Provide limited feedback and fixed difficulty
- Lack explicit modelling of engagement or emotional state[web:35][web:41][web:47][web:186]

There is a need for a child-centric system that:
- Combines structured articulation practice with child-friendly UX
- Incorporates AI-driven articulation scoring
- Monitors engagement and adapts practice in real time[web:28][web:42][web:184]

## 4. Summary of the invention (high level)

The disclosed system provides:
1. An age-adaptive user interface for children 4–10, with visuals and interaction patterns adjusted based on stored age.
2. A structured practice engine that manages sounds, words, sessions, and utterances.
3. A multi-signal engagement layer capturing behavioral and, in future, multi-modal cues.
4. An adaptation policy that dynamically adjusts practice content and motivational feedback based on:
   - Articulation performance
   - Engagement indicators
   - Age group[web:28][web:29][web:34][web:184][web:186]

The system is implemented as:
- A backend service (e.g., ASP.NET Core + PostgreSQL) managing users, children, sound targets, words, sessions, and utterances.
- A frontend PWA client (React + Vite) with age-aware theming and celebration UX.
- Planned integration with speech recognition and engagement models.

## 5. System architecture

### 5.1 Components

- **User management module**
  - Parent/caregiver accounts, secure authentication, child profiles.

- **Content management module**
  - Sound targets (e.g., /r/, /s/, /l/)
  - Words linked to sound targets, with text, optional images, and sort order.

- **Practice session module**
  - Session lifecycle:
    - Start session for (child, sound target)
    - Present sequence of words
    - Record utterances with target word, recognized text, accuracy, and metadata
    - End session with summary (AvgAccuracy, StarsEarned, etc.)[web:187][web:190][web:193]

- **Age-aware theming module**
  - Computes theme parameters (colors, font scale, mascot usage) based on child age.

- **Engagement and celebration module**
  - Captures behavioral metrics (latency, retries, drop-offs).
  - Displays age-appropriate, focused visual celebrations without overwhelming the child.

- **Planned AI/ML module**
  - Articulation scoring model (ASR + phoneme-level accuracy).
  - Engagement model (behavior + audio prosody / optional video).
  - Adaptation policy for personalized practice.

### 5.2 Data model (current implementation)

- Key entities: User, Child, SoundTarget, Word, Session, Utterance (as built in the current MVP).

- Logged attributes:
  - Utterance:
    - SoundTargetId, WordId
    - TargetWord, RecognizedText
    - AccuracyScore, Confidence
    - CreatedAtUtc
    - Optional latency and metadata (ExtraMetadataJson)
  - Session:
    - ChildId, SoundTargetId
    - StartedAtUtc, EndedAtUtc
    - TotalAttempts, AvgAccuracy
    - (Planned) StarsEarned

This design supports later claims around AI models trained on rich usage data.

## 6. Detailed description of embodiments

### 6.1 Age-adaptive UI embodiment

- The system calculates a theme object based on age:
  - For ages ≤ 6:
    - Higher color saturation
    - Larger font scale
    - More prominent mascot and playful animations
  - For ages ≥ 7:
    - Slightly muted colors
    - Standard font scale
    - Reduced playful elements, more "coach-like" visuals[web:170][web:171][web:175][web:178][web:181]

- The theme object drives styles for:
  - Practice screen layout (background, card shapes, button styling).
  - Progress indicators and feedback messages.
  - Optional mascot bubble behavior.

### 6.2 Structured practice embodiment

- For each sound target, a sequence of words is defined, with optional images.
- During a session:
  - The client fetches the word list for the selected sound target.
  - Words are presented in a defined order, with optional randomization rules.
  - For each word, the child sees a large image and text, then speaks the word.
  - The system records each attempt as an Utterance and computes an AccuracyScore.
  - After N attempts or at the caregiver's decision, the session ends and summarization occurs.

### 6.3 Engagement and celebration embodiment

- The system monitors simple engagement proxies:
  - Time between word display and attempt submission.
  - Number of consecutive low-accuracy attempts.
  - Session abandonment (session started but not properly ended).

- Feedback behavior:
  - Correct or high-accuracy attempts trigger a short floating emoji animation near the word card.
  - At the end of a session, a single confetti burst and banner are shown.
  - Animations are time-limited and do not block further input.

- For younger children, animations and mascot messaging are more visually playful; for older children, the visuals are more understated.

### 6.4 Planned multi-modal AI embodiment (future)

- Audio analysis:
  - Use child speech recordings to derive articulation accuracy and prosodic features (pitch, energy, speaking rate).
- Optional video analysis:
  - With consent, analyze facial expressions and gaze to infer engagement.
- Multi-modal model:
  - Combine audio, video, and interaction features to compute engagement and stress scores.
- Adaptation:
  - Use engagement and stress scores plus performance metrics to adjust:
    - Word difficulty
    - Session length
    - Breaks and calming prompts
    - Reward intensity

### 6.5 Offline and PWA embodiment

- The client is implemented as a PWA:
  - Caches UI shell and assets for offline access.
  - Provides an installable desktop-like experience.
  - Can queue utterance/session data for later sync when offline.

## 7. Example use case

Include one or two narrative scenarios showing:
- A 5-year-old practicing /r/ with bright theme and playful mascot.
- A 9-year-old practicing /s/ with slightly toned-down visuals and similar AI logic.

## 8. Variations and extensions

- Support for multiple languages and dialects.
- Integration with SLP dashboards and clinical decision support tools.
- Use as a screening tool (risk flags based on early practice data).
