namespace EmotiSpeakCoach.Api.Application.Sessions;

// Service for managing practice sessions.
public interface ISessionService
{
    Task<SessionSummaryResponse> StartSessionAsync(Guid userId, StartSessionRequest request, CancellationToken cancellationToken = default);
    Task<SessionSummaryResponse> EndSessionAsync(Guid userId, Guid sessionId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<SessionSummaryResponse>> GetSessionsForChildAsync(Guid userId, Guid childId, CancellationToken cancellationToken = default);
}
