namespace EmotiSpeakCoach.Api.Domain.Entities;

public class Session
{
    public Guid Id { get; set; }
    public Guid ChildId { get; set; }
    public Guid SoundTargetId { get; set; }
    public DateTime StartedAtUtc { get; set; }
    public DateTime? EndedAtUtc { get; set; }
    public string? DeviceType { get; set; }
    public double? AvgAccuracy { get; set; }
    public int TotalAttempts { get; set; }
    public int StarsEarned { get; set; } = 0;
    public DateTime CreatedAtUtc { get; set; }
    public DateTime? UpdatedAtUtc { get; set; }

    public Child Child { get; set; } = null!;
    public SoundTarget SoundTarget { get; set; } = null!;
    public ICollection<Utterance> Utterances { get; set; } = new List<Utterance>();
}
