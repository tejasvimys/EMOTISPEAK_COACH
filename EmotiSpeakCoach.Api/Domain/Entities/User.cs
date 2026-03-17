namespace EmotiSpeakCoach.Api.Domain.Entities;

public class User
{
    private string _email = string.Empty;

    public Guid Id { get; set; }

    // Normalize to lowercase for consistent uniqueness behavior.
    public string Email
    {
        get => _email;
        set => _email = value.ToLowerInvariant();
    }

    public string PasswordHash { get; set; } = string.Empty;
    public DateTime CreatedAtUtc { get; set; }
    public DateTime? UpdatedAtUtc { get; set; }

    public ICollection<Child> Children { get; set; } = new List<Child>();
}
