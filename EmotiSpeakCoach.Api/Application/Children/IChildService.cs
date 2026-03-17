namespace EmotiSpeakCoach.Api.Application.Children;

// Service for managing child profiles for the current user.
public interface IChildService
{
    Task<ChildResponse> CreateChildAsync(Guid userId, CreateChildRequest request, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<ChildResponse>> GetChildrenAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<ChildSummaryResponse> GetChildSummaryAsync(Guid userId, Guid childId, CancellationToken cancellationToken = default);
}
