namespace EmotiSpeakCoach.Api.Application.Asr;

public record AsrUtteranceRequest(
    Guid SessionId,
    Guid WordId,
    string TargetWord,
    string AudioBase64,
    int? LatencyMs);

public record AsrUtteranceResponse(
    Guid UtteranceId,
    string TargetWord,
    string RecognizedText,
    double AccuracyScore,
    double? Confidence,
    DateTime CreatedAtUtc);
