using EmotiSpeakCoach.Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace EmotiSpeakCoach.Api.Application.SoundTargets;

// Implement GetWordsForSoundAsync using EmotiSpeakDbContext.
// Requirements:
// - Throw if sound target not found or inactive.
// - Query Words where SoundTargetId = id and IsActive = true.
// - Order by SortOrder, then Text.
// - Map to WordResponse list.
public class SoundTargetService : ISoundTargetService
{
    private readonly EmotiSpeakDbContext _db;

    public SoundTargetService(EmotiSpeakDbContext db)
    {
        _db = db;
    }

    public async Task<IReadOnlyList<SoundTargetResponse>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _db.SoundTargets
            .AsNoTracking()
            .Where(soundTarget => soundTarget.IsActive)
            .OrderBy(soundTarget => soundTarget.Code)
            .Select(soundTarget => new SoundTargetResponse(
                soundTarget.Id,
                soundTarget.Code,
                soundTarget.DisplayName,
                soundTarget.Description))
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<WordResponse>> GetWordsForSoundAsync(Guid soundTargetId, CancellationToken cancellationToken = default)
    {
        var soundExistsAndActive = await _db.SoundTargets
            .AsNoTracking()
            .AnyAsync(soundTarget => soundTarget.Id == soundTargetId && soundTarget.IsActive, cancellationToken);

        if (!soundExistsAndActive)
        {
            throw new KeyNotFoundException("Sound target not found or inactive.");
        }

        return await _db.Words
            .AsNoTracking()
            .Where(word => word.SoundTargetId == soundTargetId && word.IsActive)
            .OrderBy(word => word.SortOrder)
            .ThenBy(word => word.Text)
            .Select(word => new WordResponse(
                word.Id,
                word.Text,
                word.ImageUrl,
                word.SortOrder))
            .ToListAsync(cancellationToken);
    }
}
