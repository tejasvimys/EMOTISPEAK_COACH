namespace EmotiSpeakCoach.Api.Application.Scoring;

// Static helper for converting accuracy score into stars.
public static class StarScoring
{
    public static int GetStarsForAccuracy(double accuracyScore)
    {
        if (accuracyScore >= 90)
        {
            return 2;
        }

        if (accuracyScore >= 70)
        {
            return 1;
        }

        return 0;
    }
}
