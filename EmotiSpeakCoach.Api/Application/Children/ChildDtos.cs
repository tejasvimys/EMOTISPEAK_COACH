namespace EmotiSpeakCoach.Api.Application.Children;

// DTOs for creating and returning child profiles.
public record CreateChildRequest(string Nickname, int? AgeYears);
public record ChildResponse(Guid Id, string Nickname, int? AgeYears, int TotalStars);
public record WeeklySessionsResponse(DateTime WeekStartUtc, int SessionCount);
public record AccuracyTrendPointResponse(DateTime StartedAtUtc, double? AvgAccuracy);
public record ChildSummaryResponse(
	Guid ChildId,
	string Nickname,
	int? AgeYears,
	int TotalStars,
	IReadOnlyList<WeeklySessionsResponse> SessionsPerWeek,
	IReadOnlyList<AccuracyTrendPointResponse> AccuracyOverTime);
