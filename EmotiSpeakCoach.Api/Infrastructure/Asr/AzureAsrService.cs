using EmotiSpeakCoach.Api.Application.Asr;
using Microsoft.Extensions.Configuration;

namespace EmotiSpeakCoach.Api.Infrastructure.Asr;

// Azure ASR implementation (development echo fallback for now).
public class AzureAsrService : IAsrService
{
    private const string DevEchoMode = "DevEcho";
    private const string AzureMode = "Azure";

    private readonly string? _subscriptionKey;
    private readonly string? _region;
    private readonly string _language;
    private readonly string _mode;

    public AzureAsrService(IConfiguration configuration)
    {
        _mode = configuration["Asr:Mode"] ?? DevEchoMode;
        _subscriptionKey = configuration["AzureSpeech:SubscriptionKey"];
        _region = configuration["AzureSpeech:Region"];
        _language = configuration["AzureSpeech:Language"] ?? "en-US";
    }

    public Task<AsrResult> TranscribeAndScoreAsync(
        byte[] audioBytes,
        string targetWord,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(audioBytes);

        if (string.IsNullOrWhiteSpace(targetWord))
        {
            throw new InvalidOperationException("TargetWord is required for ASR scoring.");
        }

        if (ShouldUseDevEcho())
        {
            return Task.FromResult(CreateDevEchoResult(targetWord));
        }

        // TODO: Replace with real Azure Speech call when Mode is Azure and credentials are configured.
        // Example: call Azure Speech SDK/REST with audioBytes and map transcript + confidence.
        return Task.FromResult(CreateDevEchoResult(targetWord));
    }

    private bool ShouldUseDevEcho()
    {
        if (_mode.Equals(DevEchoMode, StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        if (_mode.Equals(AzureMode, StringComparison.OrdinalIgnoreCase))
        {
            return !IsAzureConfigured();
        }

        return true;
    }

    private static AsrResult CreateDevEchoResult(string targetWord)
    {
        var recognizedText = targetWord.Trim();
        return new AsrResult(
            RecognizedText: recognizedText,
            Confidence: 1.0,
            AccuracyScore: ComputeAccuracyScore(targetWord, recognizedText));
    }

    private bool IsAzureConfigured()
    {
        return !string.IsNullOrWhiteSpace(_subscriptionKey)
            && !string.IsNullOrWhiteSpace(_region)
            && !string.IsNullOrWhiteSpace(_language);
    }

    private static double ComputeAccuracyScore(string targetWord, string recognizedText)
    {
        var target = targetWord.Trim().ToLowerInvariant();
        var recognized = recognizedText.Trim().ToLowerInvariant();

        if (target.Length == 0 && recognized.Length == 0)
        {
            return 100;
        }

        if (target.Length == 0 || recognized.Length == 0)
        {
            return 0;
        }

        if (target == recognized)
        {
            return 100;
        }

        var distance = LevenshteinDistance(target, recognized);
        var maxLength = Math.Max(target.Length, recognized.Length);
        var similarity = 1.0 - (distance / (double)maxLength);

        return Math.Round(Math.Clamp(similarity * 100.0, 0.0, 100.0), 2);
    }

    private static int LevenshteinDistance(string a, string b)
    {
        var rows = a.Length + 1;
        var cols = b.Length + 1;
        var dp = new int[rows, cols];

        for (var i = 0; i < rows; i++)
        {
            dp[i, 0] = i;
        }

        for (var j = 0; j < cols; j++)
        {
            dp[0, j] = j;
        }

        for (var i = 1; i < rows; i++)
        {
            for (var j = 1; j < cols; j++)
            {
                var cost = a[i - 1] == b[j - 1] ? 0 : 1;
                dp[i, j] = Math.Min(
                    Math.Min(dp[i - 1, j] + 1, dp[i, j - 1] + 1),
                    dp[i - 1, j - 1] + cost);
            }
        }

        return dp[a.Length, b.Length];
    }
}
