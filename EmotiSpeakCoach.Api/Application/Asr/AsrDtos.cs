namespace EmotiSpeakCoach.Api.Application.Asr;

public record AsrUtteranceRequest(
    Guid SessionId,
    Guid WordId,
    string TargetWord,
    string AudioBase64,
    long? LatencyMs,
    int? AttemptIndexForWord);

public record AsrUtteranceResponse(
    Guid UtteranceId,
    string TargetWord,
    string RecognizedText,
    double AccuracyScore,
    double? Confidence,
    DateTime CreatedAtUtc);
