namespace EmotiSpeakCoach.Api.Application.SoundTargets;

// DTOs for returning practice words to the frontend.
public record WordResponse(
    Guid Id,
    string Text,
    string? ImageUrl,
    int SortOrder
);
