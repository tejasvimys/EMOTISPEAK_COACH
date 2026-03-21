using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using EmotiSpeakCoach.Api.Application.Asr;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmotiSpeakCoach.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AsrController : ControllerBase
{
    private readonly IAsrUtteranceService _asrUtteranceService;

    public AsrController(IAsrUtteranceService asrUtteranceService)
    {
        _asrUtteranceService = asrUtteranceService;
    }

    [HttpPost("utterances")]
    public async Task<IActionResult> CreateUtteranceFromAudio(
        [FromBody] AsrUtteranceRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var response = await _asrUtteranceService.CreateFromAudioAsync(
                GetCurrentUserId(),
                request,
                cancellationToken);

            return Ok(response);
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
