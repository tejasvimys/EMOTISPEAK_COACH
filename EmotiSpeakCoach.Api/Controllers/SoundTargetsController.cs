using EmotiSpeakCoach.Api.Application.SoundTargets;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmotiSpeakCoach.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SoundTargetsController : ControllerBase
{
    private readonly ISoundTargetService _soundTargetService;

    public SoundTargetsController(ISoundTargetService soundTargetService)
    {
        _soundTargetService = soundTargetService;
    }

    [HttpGet]
    public async Task<IActionResult> GetSoundTargets(CancellationToken cancellationToken)
    {
        var targets = await _soundTargetService.GetAllAsync(cancellationToken);
        return Ok(targets);
    }

    // GET /api/soundtargets/{id}/words
    // Returns the list of practice words for a specific sound target.
    [HttpGet("{id:guid}/words")]
    public async Task<ActionResult<IReadOnlyList<WordResponse>>> GetWordsForSound(Guid id, CancellationToken cancellationToken)
    {
        try
        {
            var words = await _soundTargetService.GetWordsForSoundAsync(id, cancellationToken);
            return Ok(words);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }
}
