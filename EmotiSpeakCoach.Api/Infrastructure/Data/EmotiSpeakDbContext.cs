using EmotiSpeakCoach.Api.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace EmotiSpeakCoach.Api.Infrastructure.Data;

// EF Core DbContext for EmotiSpeak Coach.
public class EmotiSpeakDbContext : DbContext
{
    public EmotiSpeakDbContext(DbContextOptions<EmotiSpeakDbContext> options)
        : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<Child> Children => Set<Child>();
    public DbSet<SoundTarget> SoundTargets => Set<SoundTarget>();
    // Add DbSet for practice words.
    public DbSet<Word> Words { get; set; } = null!;
    public DbSet<Session> Sessions => Set<Session>();
    public DbSet<Utterance> Utterances => Set<Utterance>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Use PostgreSQL citext so email uniqueness is case-insensitive.
        modelBuilder.HasPostgresExtension("citext");

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Email)
                .IsRequired()
                .HasColumnType("citext")
                .HasConversion(v => v.ToLowerInvariant(), v => v)
                .HasMaxLength(320);
            entity.Property(e => e.PasswordHash)
                .IsRequired()
                .HasMaxLength(512);
            entity.Property(e => e.CreatedAtUtc).IsRequired();
            entity.Property(e => e.UpdatedAtUtc);

            entity.HasIndex(e => e.Email)
                .IsUnique();

            entity.HasMany(e => e.Children)
                .WithOne(e => e.User)
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Child>(entity =>
        {
            entity.ToTable(table =>
            {
                table.HasCheckConstraint("CK_Child_TotalStars_NonNegative", "\"TotalStars\" >= 0");
            });

            entity.HasKey(e => e.Id);
            entity.Property(e => e.Nickname)
                .IsRequired()
                .HasMaxLength(100);
            entity.Property(e => e.AgeYears);
            entity.Property(e => e.TotalStars)
                .HasDefaultValue(0)
                .IsRequired();
            entity.Property(e => e.CreatedAtUtc).IsRequired();
            entity.Property(e => e.UpdatedAtUtc);

            entity.HasIndex(e => e.UserId);

            entity.HasMany(e => e.Sessions)
                .WithOne(e => e.Child)
                .HasForeignKey(e => e.ChildId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<SoundTarget>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Code)
                .IsRequired()
                .HasMaxLength(20);
            entity.Property(e => e.DisplayName)
                .IsRequired()
                .HasMaxLength(100);
            entity.Property(e => e.Description)
                .HasMaxLength(500);
            entity.Property(e => e.IsActive)
                .IsRequired();
            entity.Property(e => e.CreatedAtUtc)
                .IsRequired();
            entity.Property(e => e.UpdatedAtUtc);
        });

        // Configure Word entity:
        // - HasKey(Id).
        // - Required Text with max length (e.g., 100).
        // - Optional ImageUrl with max length (e.g., 512).
        // - Default SortOrder = 0.
        // - Default IsActive = true.
        // - Relationship: one SoundTarget has many Words, with cascade delete or restrict.
        // - Index on (SoundTargetId, SortOrder).
        modelBuilder.Entity<Word>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Text)
                .IsRequired()
                .HasMaxLength(100);
            entity.Property(e => e.ImageUrl)
                .HasMaxLength(512);
            entity.Property(e => e.SortOrder)
                .HasDefaultValue(0)
                .IsRequired();
            entity.Property(e => e.IsActive)
                .HasDefaultValue(true)
                .IsRequired();
            entity.Property(e => e.CreatedAtUtc)
                .IsRequired();
            entity.Property(e => e.UpdatedAtUtc);

            entity.HasOne(e => e.SoundTarget)
                .WithMany(e => e.Words)
                .HasForeignKey(e => e.SoundTargetId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(e => new { e.SoundTargetId, e.SortOrder });
        });

        modelBuilder.Entity<Session>(entity =>
        {
            entity.ToTable(table =>
            {
                table.HasCheckConstraint("CK_Session_StarsEarned_NonNegative", "\"StarsEarned\" >= 0");
            });

            entity.HasKey(e => e.Id);
            entity.Property(e => e.StartedAtUtc).IsRequired();
            entity.Property(e => e.EndedAtUtc);
            entity.Property(e => e.DeviceType).HasMaxLength(50);
            entity.Property(e => e.AvgAccuracy);
            entity.Property(e => e.TotalAttempts).IsRequired();
            entity.Property(e => e.StarsEarned)
                .HasDefaultValue(0)
                .IsRequired();
            entity.Property(e => e.CreatedAtUtc).IsRequired();
            entity.Property(e => e.UpdatedAtUtc);

            entity.HasIndex(e => e.ChildId);

            entity.HasOne(e => e.SoundTarget)
                .WithMany()
                .HasForeignKey(e => e.SoundTargetId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasMany(e => e.Utterances)
                .WithOne(e => e.Session)
                .HasForeignKey(e => e.SessionId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Utterance>(entity =>
        {
            entity.ToTable(table =>
            {
                table.HasCheckConstraint("CK_Utterance_AccuracyScore_Range", "\"AccuracyScore\" >= 0 AND \"AccuracyScore\" <= 100");
                table.HasCheckConstraint("CK_Utterance_Confidence_Range", "\"Confidence\" IS NULL OR (\"Confidence\" >= 0 AND \"Confidence\" <= 1)");
            });

            entity.HasKey(e => e.Id);
            entity.Property(e => e.TargetWord)
                .IsRequired()
                .HasMaxLength(100);
            entity.Property(e => e.RecognizedText)
                .IsRequired()
                .HasMaxLength(200);
            entity.Property(e => e.AccuracyScore)
                .IsRequired();
            entity.Property(e => e.Confidence);
            entity.Property(e => e.CreatedAtUtc).IsRequired();
            entity.Property(e => e.AudioUrl)
                .HasMaxLength(2048);
            entity.Property(e => e.ExtraMetadataJson)
                .HasColumnType("jsonb");
        });
    }
}
