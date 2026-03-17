using EmotiSpeakCoach.Api.Domain.Entities;
using EmotiSpeakCoach.Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace EmotiSpeakCoach.Api.Application.Utterances;

// Implementation of IUtteranceService using EmotiSpeakDbContext.
public class UtteranceService : IUtteranceService
{
    private readonly EmotiSpeakDbContext _db;

    public UtteranceService(EmotiSpeakDbContext db)
    {
        _db = db;
    }

    public async Task<UtteranceResponse> CreateUtteranceAsync(Guid userId, CreateUtteranceRequest request, CancellationToken cancellationToken = default)
    {
        if (request.AccuracyScore is < 0 or > 100)
        {
            throw new InvalidOperationException("AccuracyScore must be between 0 and 100.");
        }

        if (request.Confidence is < 0 or > 1)
        {
            throw new InvalidOperationException("Confidence must be between 0 and 1 when provided.");
        }

        await using var transaction = await _db.Database.BeginTransactionAsync(cancellationToken);

        var session = await _db.Sessions
            .Include(entity => entity.Child)
            .SingleOrDefaultAsync(entity => entity.Id == request.SessionId, cancellationToken);

        if (session is null || session.Child.UserId != userId)
        {
            throw new KeyNotFoundException("Session not found for the current user.");
        }

        if (session.EndedAtUtc is not null)
        {
            throw new InvalidOperationException("Cannot record utterances for a session that has already ended.");
        }

        var utterance = new Utterance
        {
            Id = Guid.NewGuid(),
            SessionId = request.SessionId,
            TargetWord = request.TargetWord,
            RecognizedText = request.RecognizedText,
            AccuracyScore = request.AccuracyScore,
            Confidence = request.Confidence,
            CreatedAtUtc = DateTime.UtcNow,
            AudioUrl = request.AudioUrl,
        };

        _db.Utterances.Add(utterance);
        await _db.SaveChangesAsync(cancellationToken);

        session.TotalAttempts = await _db.Utterances
            .CountAsync(entity => entity.SessionId == session.Id, cancellationToken);
        session.AvgAccuracy = await _db.Utterances
            .Where(entity => entity.SessionId == session.Id)
            .Select(entity => (double?)entity.AccuracyScore)
            .AverageAsync(cancellationToken);
        session.UpdatedAtUtc = DateTime.UtcNow;

        await _db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        return new UtteranceResponse(
            utterance.Id,
            utterance.SessionId,
            utterance.TargetWord,
            utterance.RecognizedText,
            utterance.AccuracyScore,
            utterance.Confidence,
            utterance.CreatedAtUtc);
    }
}
