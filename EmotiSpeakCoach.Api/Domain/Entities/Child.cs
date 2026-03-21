namespace EmotiSpeakCoach.Api.Domain.Entities;

public class Child
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string Nickname { get; set; } = string.Empty;
    public int? AgeYears { get; set; }
    public int TotalStars { get; set; } = 0;
    public DateTime CreatedAtUtc { get; set; }
    public DateTime? UpdatedAtUtc { get; set; }

    public User User { get; set; } = null!;
    public ICollection<Session> Sessions { get; set; } = new List<Session>();
}
