namespace EmotiSpeakCoach.Api.Application.SoundTargets;

// Service method to get words for a specific sound target.
// Requirements:
// - Validate that the SoundTarget exists and is active.
// - Return active Words ordered by SortOrder then Text.
public interface ISoundTargetService
{
    Task<IReadOnlyList<SoundTargetResponse>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<WordResponse>> GetWordsForSoundAsync(Guid soundTargetId, CancellationToken cancellationToken = default);
}
