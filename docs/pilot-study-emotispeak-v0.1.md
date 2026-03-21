# EmotiSpeak Coach – Pilot Study Plan (v0.1)

## 1. Study objective

Evaluate the feasibility, engagement, and preliminary effectiveness of EmotiSpeak Coach as a home-practice tool for children with articulation goals, using both app-collected metrics (accuracy, stars, adherence) and clinician ratings.[web:184][web:185][web:186]

## 2. Design overview

- Study type: Prospective pilot (single-arm or small comparative arm).
- Duration: 4–8 weeks per child.
- Setting: Home practice between regular speech therapy sessions.
- Platform: Current EmotiSpeak Coach MVP (PWA + backend) with ASR echo mode initially; real ASR later.[web:184][web:185]

## 3. Participants

### 3.1 Inclusion criteria

- Children aged 4–10 years.
- Have at least one articulation goal (e.g., /r/, /s/, /l/).
- Receiving speech-language therapy (school or private) or under evaluation.
- Parent/caregiver able to use a smartphone/tablet/PC with microphone at home.[web:174][web:177][web:184]

### 3.2 Exclusion criteria

- Severe cognitive or behavioral issues that prevent following simple app instructions (as judged by clinician).
- Significant hearing impairment not compensated by aids.
- Families without reliable access to the required device (for this pilot).

### 3.3 Sample size (pilot)

- Target: 10–20 children (practical pilot size).
- Stratify roughly by:
  - Age groups: 4–6 vs 7–10.
  - Target sounds: ensure some /r/, /s/, /l/ distribution.[web:184][web:185]

## 4. Intervention (what participants do)

- Baseline:
  - SLP assesses each child's articulation for target sounds using a standard articulation measure or rating scale.
  - Parent receives a short onboarding and demo of EmotiSpeak Coach.

- Home practice protocol:
  - Child uses EmotiSpeak Coach at home:
    - 3–5 sessions per week.
    - 5–10 minutes per session.
  - Parent helps with login and selecting the child profile/sound.
  - Child completes a session by practicing a fixed number of words per sound (e.g., 8–12 words), as implemented in the current MVP.

- Duration:
  - 4 weeks minimum; 8 weeks preferred for more meaningful change.

- End of study:
  - SLP reassesses articulation.
  - Parents and (if appropriate) children complete short feedback questionnaires.[web:184][web:185][web:190]

## 5. Data to collect

### 5.1 App-collected metrics (already supported / easy to support)

Per Utterance:
- ChildId, SessionId, SoundTargetId, WordId.
- TargetWord, RecognizedText (echo now, real ASR later).
- AccuracyScore (0–100).
- Confidence (if available).
- CreatedAtUtc.
- Latency (time from word display to submission) – to be added via ExtraMetadataJson.
- Attempt index for that word (first attempt vs retries).[web:184][web:187][web:193]

Per Session:
- ChildId, SoundTargetId.
- StartedAtUtc, EndedAtUtc.
- TotalAttempts.
- AvgAccuracy.
- StarsEarned.
- DeviceType (web/desktop/mobile).[web:184][web:185][web:190]

Per Child:
- TotalStars.
- TotalSessions (can be derived).
- Optional: dates of first/last use.

### 5.2 Clinician-reported outcomes

Before and after the pilot:
- Articulation ratings for target sounds using a standard scale or percent correct measure.
- Clinician's global impression of change (e.g., Likert scale).[web:184][web:185][web:186][web:199]

### 5.3 Parent-/child-reported outcomes

At end of study:
- Parent ratings:
  - How easy was it to use EmotiSpeak Coach at home?
  - Did the child seem more engaged with practice vs worksheets? (Likert scale, open-ended feedback).[web:184][web:185][web:190]
- Child (age-appropriate):
  - Simple questions: "Did you like practicing with this app?", "Did you like earning stars?"

## 6. Outcome measures

### 6.1 Primary (feasibility/engagement)

- Adherence:
  - Number of sessions per week per child.
  - Average session duration.
- Engagement:
  - Average StarsEarned per session.
  - Trends in TotalStars over time.
  - Drop-off patterns (sessions started vs completed).[web:184][web:187][web:193]

### 6.2 Secondary (preliminary effectiveness)

- Change in articulation ratings (pre vs post) for the target sounds.
- Relationship between:
  - Practice quantity/quality (e.g., AvgAccuracy, TotalStars).
  - Articulation improvement.[web:184][web:185][web:199]

### 6.3 Qualitative

- Parent and SLP feedback on:
  - Age-appropriate design.
  - Ease of use at home.
  - Perceived impact on willingness to practice.

## 7. Analysis plan (high-level)

- Descriptive statistics:
  - Session counts, stars, accuracy distributions.
- Simple pre/post comparisons:
  - Articulation ratings (paired tests or non-parametric, depending on sample).
- Exploratory correlations:
  - Stars/TotalSessions vs articulation gains.
- No formal hypothesis testing required for this pilot; the aim is to inform a larger study.[web:184][web:185][web:199]

## 8. Implementation steps

1. Finalize which sounds and word lists to include in the pilot (current R/S/L sets).
2. Add any missing logging (latency, attempt index) to Utterance metadata.
3. Create simple reporting queries or scripts to export pilot data (CSV) for analysis.
4. Draft parent consent and information sheet (with clinician/legal input).
5. Identify 1–2 SLP collaborators to recruit suitable participants.
6. Run a very small internal test with 1–2 families to debug before full pilot.

## 9. Ethical/IRB considerations

- Depending on jurisdiction and collaboration, this may require ethics review (IRB) since it involves children and health-related data.
- Data should be de-identified or pseudonymized for analysis.[web:184][web:185][web:199]
- App must clearly state it is a practice tool and not a diagnostic device.
