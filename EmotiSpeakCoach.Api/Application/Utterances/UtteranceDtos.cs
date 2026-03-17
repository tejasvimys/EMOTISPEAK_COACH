namespace EmotiSpeakCoach.Api.Application.Utterances;

// DTOs for recording utterances.
public record CreateUtteranceRequest(
    Guid SessionId,
    string TargetWord,
    string RecognizedText,
    double AccuracyScore,
    double? Confidence,
    string? AudioUrl);

public record UtteranceResponse(
    Guid Id,
    Guid SessionId,
    string TargetWord,
    string RecognizedText,
    double AccuracyScore,
    double? Confidence,
    DateTime CreatedAtUtc);
