using EmotiSpeakCoach.Api.Domain.Entities;
using EmotiSpeakCoach.Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace EmotiSpeakCoach.Api.Application.Children;

// Implementation of IChildService using EmotiSpeakDbContext.
public class ChildService : IChildService
{
    private readonly EmotiSpeakDbContext _db;

    public ChildService(EmotiSpeakDbContext db)
    {
        _db = db;
    }

    public async Task<ChildResponse> CreateChildAsync(Guid userId, CreateChildRequest request, CancellationToken cancellationToken = default)
    {
        var child = new Child
        {
            Id           = Guid.NewGuid(),
            UserId       = userId,
            Nickname     = request.Nickname,
            AgeYears     = request.AgeYears,
            CreatedAtUtc = DateTime.UtcNow,
        };

        _db.Children.Add(child);
        await _db.SaveChangesAsync(cancellationToken);

        return new ChildResponse(child.Id, child.Nickname, child.AgeYears, child.TotalStars);
    }

    public async Task<IReadOnlyList<ChildResponse>> GetChildrenAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        return await _db.Children
            .Where(c => c.UserId == userId)
            .OrderBy(c => c.CreatedAtUtc)
            .Select(c => new ChildResponse(c.Id, c.Nickname, c.AgeYears, c.TotalStars))
            .ToListAsync(cancellationToken);
    }

    public async Task<ChildSummaryResponse> GetChildSummaryAsync(Guid userId, Guid childId, CancellationToken cancellationToken = default)
    {
        var child = await _db.Children
            .AsNoTracking()
            .SingleOrDefaultAsync(entity => entity.Id == childId && entity.UserId == userId, cancellationToken);

        if (child is null)
        {
            throw new KeyNotFoundException("Child not found for the current user.");
        }

        var sessions = await _db.Sessions
            .AsNoTracking()
            .Where(session => session.ChildId == childId)
            .OrderBy(session => session.StartedAtUtc)
            .Select(session => new
            {
                session.StartedAtUtc,
                session.AvgAccuracy,
            })
            .ToListAsync(cancellationToken);

        var sessionsPerWeek = sessions
            .GroupBy(session => GetWeekStartUtc(session.StartedAtUtc))
            .OrderBy(group => group.Key)
            .Select(group => new WeeklySessionsResponse(group.Key, group.Count()))
            .ToList();

        var accuracyOverTime = sessions
            .Select(session => new AccuracyTrendPointResponse(session.StartedAtUtc, session.AvgAccuracy))
            .ToList();

        return new ChildSummaryResponse(
            child.Id,
            child.Nickname,
            child.AgeYears,
            child.TotalStars,
            sessionsPerWeek,
            accuracyOverTime);
    }

    private static DateTime GetWeekStartUtc(DateTime value)
    {
        var utcDate = value.Kind == DateTimeKind.Utc ? value : value.ToUniversalTime();
        var date = utcDate.Date;
        var diff = ((int)date.DayOfWeek + 6) % 7;
        return date.AddDays(-diff);
    }
}
