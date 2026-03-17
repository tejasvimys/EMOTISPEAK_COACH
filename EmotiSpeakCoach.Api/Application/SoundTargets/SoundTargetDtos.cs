namespace EmotiSpeakCoach.Api.Application.SoundTargets;

public record SoundTargetResponse(
    Guid Id,
    string Code,
    string DisplayName,
    string? Description);
