namespace EmotiSpeakCoach.Api.Domain.Entities;

public class Utterance
{
    public Guid Id { get; set; }
    public Guid SessionId { get; set; }
    public string TargetWord { get; set; } = string.Empty;
    public string RecognizedText { get; set; } = string.Empty;
    public double AccuracyScore { get; set; }
    public double? Confidence { get; set; }
    public DateTime CreatedAtUtc { get; set; }
    public string? AudioUrl { get; set; }
    // ExtraMetadataJson structure (JSON) will include values such as:
    // {
    //   "latencyMs": 1234,
    //   "attemptIndexForWord": 1,
    //   "deviceType": "web",
    //   "clientTimestampUtc": "2026-03-21T19:30:00Z"
    // }
    public string? ExtraMetadataJson { get; set; }

    public Session Session { get; set; } = null!;
}
