namespace EmotiSpeakCoach.Api.Application.Utterances;

// Service for recording utterances during a session.
public interface IUtteranceService
{
    Task<UtteranceResponse> CreateUtteranceAsync(Guid userId, CreateUtteranceRequest request, CancellationToken cancellationToken = default);
}
