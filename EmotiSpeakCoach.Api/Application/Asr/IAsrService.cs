namespace EmotiSpeakCoach.Api.Application.Asr;

// Service for speech-to-text and articulation scoring.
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
