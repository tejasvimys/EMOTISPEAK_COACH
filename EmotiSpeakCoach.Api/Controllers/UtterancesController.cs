using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using EmotiSpeakCoach.Api.Application.Utterances;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmotiSpeakCoach.Api.Controllers;

// API controller for utterances.
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class UtterancesController : ControllerBase
{
    private readonly IUtteranceService _utteranceService;

    public UtterancesController(IUtteranceService utteranceService)
    {
        _utteranceService = utteranceService;
    }

    [HttpPost]
    public async Task<IActionResult> CreateUtterance([FromBody] CreateUtteranceRequest request, CancellationToken cancellationToken)
    {
        try
        {
            var utterance = await _utteranceService.CreateUtteranceAsync(GetCurrentUserId(), request, cancellationToken);
            return Ok(utterance);
        }
        catch (KeyNotFoundException exception)
        {
            return NotFound(new { error = exception.Message });
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { error = exception.Message });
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
