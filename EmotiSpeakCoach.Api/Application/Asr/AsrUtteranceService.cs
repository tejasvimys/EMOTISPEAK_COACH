using System.Text.Json;
using EmotiSpeakCoach.Api.Application.Scoring;
using EmotiSpeakCoach.Api.Domain.Entities;
using EmotiSpeakCoach.Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace EmotiSpeakCoach.Api.Application.Asr;

public class AsrUtteranceService : IAsrUtteranceService
{
    private readonly EmotiSpeakDbContext _db;
    private readonly IAsrService _asrService;

    public AsrUtteranceService(EmotiSpeakDbContext db, IAsrService asrService)
    {
        _db = db;
        _asrService = asrService;
    }

    public async Task<AsrUtteranceResponse> CreateFromAudioAsync(
        Guid userId,
        AsrUtteranceRequest request,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.TargetWord))
        {
            throw new InvalidOperationException("TargetWord is required.");
        }

        if (string.IsNullOrWhiteSpace(request.AudioBase64))
        {
            throw new InvalidOperationException("AudioBase64 is required.");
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

        var wordExistsForSound = await _db.Words
            .AnyAsync(
                entity => entity.Id == request.WordId
                    && entity.SoundTargetId == session.SoundTargetId
                    && entity.IsActive,
                cancellationToken);

        if (!wordExistsForSound)
        {
            throw new KeyNotFoundException("Word not found for this session's sound target.");
        }

        var audioBytes = DecodeBase64Audio(request.AudioBase64);
        var asrResult = await _asrService.TranscribeAndScoreAsync(audioBytes, request.TargetWord, cancellationToken);

        var metadata = JsonSerializer.Serialize(new
        {
            request.WordId,
            request.LatencyMs,
            request.AttemptIndexForWord,
            session.DeviceType,
            ClientTimestampUtc = DateTime.UtcNow,
            AudioBytesLength = audioBytes.Length,
            Source = "asr",
        });

        var utterance = new Utterance
        {
            Id = Guid.NewGuid(),
            SessionId = request.SessionId,
            TargetWord = request.TargetWord.Trim(),
            RecognizedText = asrResult.RecognizedText,
            AccuracyScore = asrResult.AccuracyScore,
            Confidence = asrResult.Confidence,
            CreatedAtUtc = DateTime.UtcNow,
            ExtraMetadataJson = metadata,
        };

        _db.Utterances.Add(utterance);

        var starsAwarded = StarScoring.GetStarsForAccuracy(asrResult.AccuracyScore);
        session.StarsEarned += starsAwarded;
        session.Child.TotalStars += starsAwarded;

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

        return new AsrUtteranceResponse(
            utterance.Id,
            utterance.TargetWord,
            utterance.RecognizedText,
            utterance.AccuracyScore,
            utterance.Confidence,
            utterance.CreatedAtUtc);
    }

    private static byte[] DecodeBase64Audio(string rawAudioBase64)
    {
        var payload = rawAudioBase64.Trim();
        var commaIndex = payload.IndexOf(',');

        if (commaIndex >= 0)
        {
            payload = payload[(commaIndex + 1)..];
        }

        try
        {
            return Convert.FromBase64String(payload);
        }
        catch (FormatException exception)
        {
            throw new InvalidOperationException("AudioBase64 is not a valid base64 string.", exception);
        }
    }
}
