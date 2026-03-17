using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using EmotiSpeakCoach.Api.Application.Sessions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmotiSpeakCoach.Api.Controllers;

// API controller for managing practice sessions.
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SessionsController : ControllerBase
{
    private readonly ISessionService _sessionService;

    public SessionsController(ISessionService sessionService)
    {
        _sessionService = sessionService;
    }

    [HttpPost("start")]
    public async Task<IActionResult> StartSession([FromBody] StartSessionRequest request, CancellationToken cancellationToken)
    {
        try
        {
            var session = await _sessionService.StartSessionAsync(GetCurrentUserId(), request, cancellationToken);
            return Ok(session);
        }
        catch (KeyNotFoundException exception)
        {
            return NotFound(new { error = exception.Message });
        }
    }

    [HttpPost("{id:guid}/end")]
    public async Task<IActionResult> EndSession(Guid id, CancellationToken cancellationToken)
    {
        try
        {
            var session = await _sessionService.EndSessionAsync(GetCurrentUserId(), id, cancellationToken);
            return Ok(session);
        }
        catch (KeyNotFoundException exception)
        {
            return NotFound(new { error = exception.Message });
        }
    }

    [HttpGet]
    public async Task<IActionResult> GetSessions([FromQuery] Guid childId, CancellationToken cancellationToken)
    {
        try
        {
            var sessions = await _sessionService.GetSessionsForChildAsync(GetCurrentUserId(), childId, cancellationToken);
            return Ok(sessions);
        }
        catch (KeyNotFoundException exception)
        {
            return NotFound(new { error = exception.Message });
        }
    }

    private Guid GetCurrentUserId()
    {
        var userId = User.FindFirstValue(JwtRegisteredClaimNames.Sub)
            ?? User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? throw new InvalidOperationException("User id claim not found.");
        return Guid.Parse(userId);
    }
}
