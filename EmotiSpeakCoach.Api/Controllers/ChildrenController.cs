using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using EmotiSpeakCoach.Api.Application.Children;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmotiSpeakCoach.Api.Controllers;

// API controller for managing child profiles.
// Routes (all require authentication):
// - GET  /api/children -> list children for current user.
// - POST /api/children -> create child for current user.
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ChildrenController : ControllerBase
{
    private readonly IChildService _childService;

    public ChildrenController(IChildService childService)
    {
        _childService = childService;
    }

    [HttpGet]
    public async Task<IActionResult> GetChildren(CancellationToken cancellationToken)
    {
        var userId   = GetCurrentUserId();
        var children = await _childService.GetChildrenAsync(userId, cancellationToken);
        return Ok(children);
    }

    [HttpPost]
    public async Task<IActionResult> CreateChild([FromBody] CreateChildRequest request, CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();
        var child  = await _childService.CreateChildAsync(userId, request, cancellationToken);
        return CreatedAtAction(nameof(GetChildren), child);
    }

    [HttpGet("{id:guid}/summary")]
    public async Task<IActionResult> GetChildSummary(Guid id, CancellationToken cancellationToken)
    {
        try
        {
            var summary = await _childService.GetChildSummaryAsync(GetCurrentUserId(), id, cancellationToken);
            return Ok(summary);
        }
        catch (KeyNotFoundException exception)
        {
            return NotFound(new { error = exception.Message });
        }
    }

    // Helper to get current user Id from JWT sub claim.
    private Guid GetCurrentUserId()
    {
        var userId = User.FindFirstValue(JwtRegisteredClaimNames.Sub)
                  ?? User.FindFirstValue(ClaimTypes.NameIdentifier)
                  ?? throw new InvalidOperationException("User id claim not found.");
        return Guid.Parse(userId);
    }
}
