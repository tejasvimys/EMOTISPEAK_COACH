using EmotiSpeakCoach.Api.Application.SoundTargets;
using EmotiSpeakCoach.Api.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EmotiSpeakCoach.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SoundTargetsController : ControllerBase
{
    private readonly EmotiSpeakDbContext _db;

    public SoundTargetsController(EmotiSpeakDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> GetSoundTargets(CancellationToken cancellationToken)
    {
        var targets = await _db.SoundTargets
            .AsNoTracking()
            .Where(soundTarget => soundTarget.IsActive)
            .OrderBy(soundTarget => soundTarget.Code)
            .Select(soundTarget => new SoundTargetResponse(
                soundTarget.Id,
                soundTarget.Code,
                soundTarget.DisplayName,
                soundTarget.Description))
            .ToListAsync(cancellationToken);

        return Ok(targets);
    }
}
