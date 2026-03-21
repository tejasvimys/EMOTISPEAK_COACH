namespace EmotiSpeakCoach.Api.Application.Asr;

public interface IAsrUtteranceService
{
    Task<AsrUtteranceResponse> CreateFromAudioAsync(
        Guid userId,
        AsrUtteranceRequest request,
        CancellationToken cancellationToken = default);
}
