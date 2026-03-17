using System.Text;

namespace EmotiSpeakCoach.Api.Application.Scoring;

// Simple text similarity scorer to support future ASR integration.
public class SimpleAccuracyScoringService : IAccuracyScoringService
{
    public double CalculateScore(string targetWord, string recognizedText)
    {
        var normalizedTarget = Normalize(targetWord);
        var normalizedRecognized = Normalize(recognizedText);

        if (string.IsNullOrWhiteSpace(normalizedTarget))
        {
            throw new InvalidOperationException("Target word is required for scoring.");
        }

        if (string.IsNullOrWhiteSpace(normalizedRecognized))
        {
            return 0;
        }

        if (normalizedTarget == normalizedRecognized)
        {
            return 100;
        }

        var distance = ComputeLevenshteinDistance(normalizedTarget, normalizedRecognized);
        var maxLength = Math.Max(normalizedTarget.Length, normalizedRecognized.Length);
        var similarity = 1d - ((double)distance / maxLength);

        return Math.Round(Math.Clamp(similarity * 100d, 0d, 100d), 2);
    }

    private static string Normalize(string input)
    {
        var builder = new StringBuilder(input.Length);

        foreach (var character in input.Trim().ToLowerInvariant())
        {
            if (char.IsLetterOrDigit(character) || char.IsWhiteSpace(character))
            {
                builder.Append(character);
            }
        }

        return builder.ToString();
    }

    private static int ComputeLevenshteinDistance(string source, string target)
    {
        var distances = new int[source.Length + 1, target.Length + 1];

        for (var row = 0; row <= source.Length; row++)
        {
            distances[row, 0] = row;
        }

        for (var column = 0; column <= target.Length; column++)
        {
            distances[0, column] = column;
        }

        for (var row = 1; row <= source.Length; row++)
        {
            for (var column = 1; column <= target.Length; column++)
            {
                var substitutionCost = source[row - 1] == target[column - 1] ? 0 : 1;
                distances[row, column] = Math.Min(
                    Math.Min(
                        distances[row - 1, column] + 1,
                        distances[row, column - 1] + 1),
                    distances[row - 1, column - 1] + substitutionCost);
            }
        }

        return distances[source.Length, target.Length];
    }
}
