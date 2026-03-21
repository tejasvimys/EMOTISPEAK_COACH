namespace EmotiSpeakCoach.Api.Domain.Entities;

// Entity representing a practice word for a specific sound target.
// Properties:
// - Id: GUID primary key.
// - SoundTargetId: foreign key to SoundTarget.
// - Text: required word text (e.g., "rabbit").
// - ImageUrl: optional string for a picture associated with the word.
// - SortOrder: int controlling display order within a sound.
// - IsActive: bool flag to enable/disable the word.
// - CreatedAtUtc: DateTime in UTC when the word was created.
// - UpdatedAtUtc: nullable DateTime in UTC for last update.
// Navigation:
// - SoundTarget: related SoundTarget entity.
public class Word
{
    public Guid Id { get; set; }
    public Guid SoundTargetId { get; set; }
    public string Text { get; set; } = string.Empty;
    public string? ImageUrl { get; set; }
    public int SortOrder { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAtUtc { get; set; }
    public DateTime? UpdatedAtUtc { get; set; }

    public SoundTarget SoundTarget { get; set; } = null!;
}
