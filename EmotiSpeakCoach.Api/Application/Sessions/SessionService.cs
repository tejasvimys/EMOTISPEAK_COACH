using EmotiSpeakCoach.Api.Domain.Entities;
using EmotiSpeakCoach.Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace EmotiSpeakCoach.Api.Application.Sessions;

// Implementation of ISessionService using EmotiSpeakDbContext.
public class SessionService : ISessionService
{
    private readonly EmotiSpeakDbContext _db;

    public SessionService(EmotiSpeakDbContext db)
    {
        _db = db;
    }

    public async Task<SessionSummaryResponse> StartSessionAsync(Guid userId, StartSessionRequest request, CancellationToken cancellationToken = default)
    {
        var childExists = await _db.Children
            .AnyAsync(child => child.Id == request.ChildId && child.UserId == userId, cancellationToken);

        if (!childExists)
        {
            throw new KeyNotFoundException("Child not found for the current user.");
        }

        var soundTargetExists = await _db.SoundTargets
            .AnyAsync(soundTarget => soundTarget.Id == request.SoundTargetId && soundTarget.IsActive, cancellationToken);

        if (!soundTargetExists)
        {
            throw new KeyNotFoundException("Active sound target not found.");
        }

        var session = new Session
        {
            Id = Guid.NewGuid(),
            ChildId = request.ChildId,
            SoundTargetId = request.SoundTargetId,
            StartedAtUtc = DateTime.UtcNow,
            EndedAtUtc = null,
            DeviceType = request.DeviceType,
            AvgAccuracy = null,
            TotalAttempts = 0,
            StarsEarned = 0,
            CreatedAtUtc = DateTime.UtcNow,
        };

        _db.Sessions.Add(session);
        await _db.SaveChangesAsync(cancellationToken);

        return MapSummary(session);
    }

    public async Task<SessionSummaryResponse> EndSessionAsync(Guid userId, Guid sessionId, CancellationToken cancellationToken = default)
    {
        var session = await _db.Sessions
            .Include(entity => entity.Child)
            .SingleOrDefaultAsync(entity => entity.Id == sessionId, cancellationToken);

        if (session is null || session.Child.UserId != userId)
        {
            throw new KeyNotFoundException("Session not found for the current user.");
        }

        var sessionMetrics = await GetSessionMetricsAsync(session.Id, cancellationToken);

        session.EndedAtUtc = DateTime.UtcNow;
        session.TotalAttempts = sessionMetrics.TotalAttempts;
        session.AvgAccuracy = sessionMetrics.AvgAccuracy;
        session.UpdatedAtUtc = DateTime.UtcNow;

        await _db.SaveChangesAsync(cancellationToken);

        return MapSummary(session);
    }

    public async Task<IReadOnlyList<SessionSummaryResponse>> GetSessionsForChildAsync(Guid userId, Guid childId, CancellationToken cancellationToken = default)
    {
        var childExists = await _db.Children
            .AnyAsync(child => child.Id == childId && child.UserId == userId, cancellationToken);

        if (!childExists)
        {
            throw new KeyNotFoundException("Child not found for the current user.");
        }

        return await _db.Sessions
            .AsNoTracking()
            .Where(session => session.ChildId == childId)
            .OrderByDescending(session => session.StartedAtUtc)
            .Select(session => new SessionSummaryResponse(
                session.Id,
                session.ChildId,
                session.SoundTargetId,
                session.StartedAtUtc,
                session.EndedAtUtc,
                session.AvgAccuracy,
                session.TotalAttempts,
                session.StarsEarned))
            .ToListAsync(cancellationToken);
    }

    private async Task<(int TotalAttempts, double? AvgAccuracy)> GetSessionMetricsAsync(Guid sessionId, CancellationToken cancellationToken)
    {
        var totalAttempts = await _db.Utterances
            .CountAsync(utterance => utterance.SessionId == sessionId, cancellationToken);

        var avgAccuracy = await _db.Utterances
            .Where(utterance => utterance.SessionId == sessionId)
            .Select(utterance => (double?)utterance.AccuracyScore)
            .AverageAsync(cancellationToken);

        return (totalAttempts, avgAccuracy);
    }

    private static SessionSummaryResponse MapSummary(Session session)
    {
        return new SessionSummaryResponse(
            session.Id,
            session.ChildId,
            session.SoundTargetId,
            session.StartedAtUtc,
            session.EndedAtUtc,
            session.AvgAccuracy,
            session.TotalAttempts,
            session.StarsEarned);
    }
}
