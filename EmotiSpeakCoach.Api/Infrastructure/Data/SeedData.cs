using EmotiSpeakCoach.Api.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace EmotiSpeakCoach.Api.Infrastructure.Data;

// Seed initial data for EmotiSpeak Coach (e.g., default SoundTargets).
public static class SeedData
{
    public static async Task EnsureSeedDataAsync(EmotiSpeakDbContext context, CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;

        var soundDefaults = new[]
        {
            (Code: "R", DisplayName: "R sound", Description: "Default articulation target for Phase 1 practice."),
            (Code: "S", DisplayName: "S sound", Description: "Common high-frequency /s/ target words."),
            (Code: "L", DisplayName: "L sound", Description: "Common high-frequency /l/ target words."),
        };

        foreach (var sound in soundDefaults)
        {
            var existing = await context.SoundTargets
                .SingleOrDefaultAsync(soundTarget => soundTarget.Code == sound.Code, cancellationToken);

            if (existing is null)
            {
                context.SoundTargets.Add(new SoundTarget
                {
                    Id = Guid.NewGuid(),
                    Code = sound.Code,
                    DisplayName = sound.DisplayName,
                    Description = sound.Description,
                    IsActive = true,
                    CreatedAtUtc = now,
                });
            }
            else if (!existing.IsActive)
            {
                existing.IsActive = true;
                existing.UpdatedAtUtc = now;
            }
        }

        await context.SaveChangesAsync(cancellationToken);

        // After ensuring SoundTargets exist, ensure a small set of Words per sound.
        // Example:
        // - R: "rabbit", "robot", "rain", "car", "rocket"
        // - S: "sun", "sock", "bus", "sand", "juice"
        // - L: "lion", "leaf", "ball", "blue", "light"
        //
        // Requirements:
        // - For each SoundTarget, check if any Words exist.
        // - If none, insert a default list of Words with SortOrder starting from 1.
        var wordDefaults = new Dictionary<string, string[]>
        {
            ["R"] = ["rabbit", "robot", "rain", "car", "rocket"],
            ["S"] = ["sun", "sock", "bus", "sand", "juice"],
            ["L"] = ["lion", "leaf", "ball", "blue", "light"],
        };

        foreach (var entry in wordDefaults)
        {
            var soundTarget = await context.SoundTargets
                .SingleOrDefaultAsync(sound => sound.Code == entry.Key, cancellationToken);

            if (soundTarget is null)
            {
                continue;
            }

            var hasWords = await context.Words
                .AnyAsync(word => word.SoundTargetId == soundTarget.Id, cancellationToken);

            if (hasWords)
            {
                continue;
            }

            var words = entry.Value
                .Select((text, index) => new Word
                {
                    Id = Guid.NewGuid(),
                    SoundTargetId = soundTarget.Id,
                    Text = text,
                    SortOrder = index + 1,
                    IsActive = true,
                    CreatedAtUtc = now,
                });

            context.Words.AddRange(words);
        }

        await context.SaveChangesAsync(cancellationToken);
    }
}
