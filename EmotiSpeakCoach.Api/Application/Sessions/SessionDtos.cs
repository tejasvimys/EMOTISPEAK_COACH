namespace EmotiSpeakCoach.Api.Application.Sessions;

// DTOs for creating sessions and returning summaries.
public record StartSessionRequest(Guid ChildId, Guid SoundTargetId, string? DeviceType);

public record SessionSummaryResponse(
    Guid Id,
    Guid ChildId,
    Guid SoundTargetId,
    DateTime StartedAtUtc,
    DateTime? EndedAtUtc,
    double? AvgAccuracy,
    int TotalAttempts,
    int StarsEarned);
