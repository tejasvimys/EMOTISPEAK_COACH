namespace EmotiSpeakCoach.Api.Application.Scoring;

// Helper service for basic text-based pronunciation accuracy scoring.
public interface IAccuracyScoringService
{
    double CalculateScore(string targetWord, string recognizedText);
}
