# ASR (Automatic Speech Recognition) Architecture

## Overview

EmotiSpeak Coach will use **backend-centric ASR** powered by **Azure Speech-to-Text** as the primary implementation path, with optional browser Web Speech API fallback for quick demos.

## High-level flow (per utterance)

```
1. Child sees word on screen, taps "Speak" button
2. Browser records audio (MediaDevices.getUserMedia)
3. Frontend encodes audio → Base64 → sends to backend
4. Backend receives POST /api/asr/utterances with:
   - sessionId, wordId, targetWord
   - audioBase64 (binary audio data as string)
5. Backend ASR pipeline:
   - Decode Base64 → byte[]
   - Call Azure Speech-to-Text with audio
   - Get: RecognizedText + Confidence score
   - Compute: AccuracyScore (targetWord vs RecognizedText)
6. Backend creates Utterance row with:
   - TargetWord, RecognizedText, AccuracyScore, Confidence
   - Session metrics (TotalAttempts, AvgAccuracy) updated
7. Response returns AccuracyScore + RecognizedText to frontend
8. Frontend shows feedback:
   - Correct (high accuracy) → floating emoji + advance
   - Try again (low accuracy) → retry prompt
   - Session end → confetti + banner with final score
```

## Backend services architecture

### Layer 1: Core ASR abstraction

**File:** `Application/Asr/IAsrService.cs`

```csharp
public interface IAsrService
{
    Task<AsrResult> TranscribeAndScoreAsync(
        byte[] audioBytes,
        string targetWord,
        CancellationToken cancellationToken = default);
}

public record AsrResult(
    string RecognizedText,
    double? Confidence,
    double AccuracyScore);
```

**Purpose:** Isolate ASR provider (Azure, local Whisper, etc.) behind a single interface. Easy to swap implementations.

### Layer 2: Utterance creation logic

**File:** `Application/Asr/IAsrUtteranceService.cs`

```csharp
public interface IAsrUtteranceService
{
    Task<AsrUtteranceResponse> CreateFromAudioAsync(
        Guid userId,
        AsrUtteranceRequest request,
        CancellationToken cancellationToken = default);
}

public record AsrUtteranceRequest(
    Guid SessionId,
    Guid WordId,
    string TargetWord,
    string AudioBase64);

public record AsrUtteranceResponse(
    Guid UtteranceId,
    string TargetWord,
    string RecognizedText,
    double AccuracyScore,
    double? Confidence,
    DateTime CreatedAtUtc);
```

**Responsibilities:**
- Validate session ownership (user's child)
- Decode Base64 audio
- Call IAsrService.TranscribeAndScoreAsync
- Create Utterance record in DB
- Update Session.TotalAttempts, Session.AvgAccuracy
- Return scores for immediate UI feedback

### Layer 3: HTTP controller

**File:** `Controllers/AsrController.cs`

Route: `POST /api/asr/utterances`

Auth: `[Authorize]` (JWT required)

Accept `AsrUtteranceRequest` → return `AsrUtteranceResponse`

## Frontend audio capture

### Basic flow

1. User taps "Speak" button
2. `MediaDevices.getUserMedia({ audio: true })` starts recording
3. Recording continues until:
   - User taps "Stop" button, OR
   - Timer expires (2–3 seconds)
4. Audio Blob → Base64 string
5. POST to `/api/asr/utterances` with Base64
6. Receive AccuracyScore + RecognizedText
7. Update UI (progress, celebration, feedback)

### Implementation details

**File:** `src/api/client.ts`

Add types and helper:

```ts
export interface AsrUtteranceRequest {
  sessionId: string;
  wordId: string;
  targetWord: string;
  audioBase64: string;
}

export interface AsrUtteranceResponse {
  utteranceId: string;
  targetWord: string;
  recognizedText: string;
  accuracyScore: number;
  confidence?: number | null;
  createdAtUtc: string;
}

export const asrApi = {
  createUtteranceFromAudio: async (req: AsrUtteranceRequest): Promise<AsrUtteranceResponse> => {
    // POST /api/asr/utterances
  }
};
```

**File:** `src/pages/PracticePage.tsx`

Add recording logic near "Speak" button:

- State: `isRecording`, `audioBlob`
- On "Speak" press: call `startRecording()`
- On "Stop" press: call `stopRecording()` → encode → submit to backend
- On response: decode AccuracyScore, update UI and celebration logic

Optional: extract into `src/hooks/useAudioRecorder.ts` for reusability.

## Azure Speech integration (Phase 2)

### Prerequisites

- Azure subscription + Speech resource
- Subscription key + region
- Language code (e.g., "en-US")

### Implementation

**File:** `Infrastructure/Asr/AzureAsrService.cs`

```csharp
public class AzureAsrService : IAsrService
{
    // Read from config:
    // - AzureSpeech:SubscriptionKey
    // - AzureSpeech:Region
    // - AzureSpeech:Language
    // 
    // Call Azure Speech-to-Text API or SDK with audioBytes
    // Map response to AsrResult (RecognizedText, Confidence, AccuracyScore)
}
```

Options:
- Azure Speech SDK (NuGet: `Microsoft.CognitiveServices.Speech`)
- Azure Speech REST API (HTTP POST to `https://<region>.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1`)

### Accuracy scoring algorithm

Map recognized text to target word:

1. **Exact match:** AccuracyScore = 100
2. **Phonetic similarity:** Use edit distance (Levenshtein) or phonetic matching (SOUNDEX, metaphone)
   - Distance 0–1: 90–100
   - Distance 2–3: 70–90
   - Distance 4+: <70
3. **Length mismatch:** If recognized length < 50% of target, cap at 60

Example (pseudo-code):

```csharp
private double ComputeAccuracyScore(string targetWord, string recognizedText)
{
    var target = targetWord.ToLowerInvariant().Trim();
    var recognized = recognizedText.ToLowerInvariant().Trim();

    if (target == recognized)
        return 100.0;

    int distance = LevenshteinDistance(target, recognized);
    int maxLen = Math.Max(target.Length, recognized.Length);
    
    double similarity = 1.0 - (distance / (double)maxLen);
    return Math.Max(0, Math.Min(100, similarity * 100));
}
```

Later, replace with ML-based phoneme-level scoring for better clinical accuracy.

## Development vs. production

### Development (now)

- AzureAsrService returns echo:
  ```csharp
  public async Task<AsrResult> TranscribeAndScoreAsync(byte[] audioBytes, string targetWord, CancellationToken ct = default)
  {
      return new AsrResult(
          RecognizedText: targetWord,
          Confidence: 1.0,
          AccuracyScore: 100.0);
  }
  ```
- Full ASR pipeline works end-to-end (frontend → backend → DB → UX)
- No Azure credential needed yet
- Useful for testing UI feedback, session lifecycle, metrics collection

### Production (when Azure is ready)

- Real Azure Speech configuration loaded from secrets
- Audio actually sent to Azure
- Confidence score comes from Azure
- AccuracyScore computed properly (not echo)

## Future enhancements

1. **Multi-modal engagement scoring:** Add audio prosody (pitch, energy, speaking rate) analysis from same Azure call
2. **Custom speech models:** Fine-tune ASR for atypical/child speech if generic model performance is insufficient
3. **Offline fallback:** Optional Whisper-based model running on backend or client for privacy/offline scenarios
4. **Phoneme-level accuracy:** Replace edit-distance scoring with phoneme-level error analysis from speech engine
5. **Error pattern tracking:** Log specific phoneme errors (e.g., /r/ → /w/, /s/ → /θ/) for SLP dashboards

## Security & privacy

- Audio files are temporary (not persisted, only transcript + scores stored)
- PHI handling: future BAA agreement with Azure for clinical use
- HIPAA compliance: minimal identifiers in logs, encrypted in transit (HTTPS only)
- User consent: record that audio was used for ASR and accuracy scoring

## Testing strategy (Phase 2)

- Unit tests: mock IAsrService, test accuracy scoring algorithm
- Integration tests: test full ASR pipeline with stubbed Azure call
- End-to-end: real audio files (sample voiced words), verify transcript + score
- Clinical validation: compare automated scores vs. SLP scoring on pilot data
