using EmotiSpeakCoach.Api.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace EmotiSpeakCoach.Api.Infrastructure.Data;

// Seed initial data for EmotiSpeak Coach (e.g., default SoundTargets).
public static class SeedData
{
    public static async Task EnsureSeedDataAsync(EmotiSpeakDbContext context, CancellationToken cancellationToken = default)
    {
        var hasDefaultSound = await context.SoundTargets
            .AnyAsync(soundTarget => soundTarget.Code == "R", cancellationToken);

        if (hasDefaultSound)
        {
            return;
        }

        context.SoundTargets.Add(new SoundTarget
        {
            Id = Guid.NewGuid(),
            Code = "R",
            DisplayName = "R sound",
            Description = "Default articulation target for Phase 1 practice.",
            IsActive = true,
            CreatedAtUtc = DateTime.UtcNow,
        });

        await context.SaveChangesAsync(cancellationToken);
    }
}
