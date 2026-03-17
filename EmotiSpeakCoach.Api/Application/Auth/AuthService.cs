using EmotiSpeakCoach.Api.Application.Security;
using EmotiSpeakCoach.Api.Domain.Entities;
using EmotiSpeakCoach.Api.Infrastructure.Data;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace EmotiSpeakCoach.Api.Application.Auth;

// Implementation of IAuthService using EmotiSpeakDbContext and JwtTokenService.
// Passwords are hashed with PBKDF2 via ASP.NET Core PasswordHasher<T>.
public class AuthService : IAuthService
{
    private readonly EmotiSpeakDbContext _db;
    private readonly JwtTokenService _tokenService;
    private readonly IPasswordHasher<User> _passwordHasher;

    public AuthService(EmotiSpeakDbContext db, JwtTokenService tokenService, IPasswordHasher<User> passwordHasher)
    {
        _db             = db;
        _tokenService   = tokenService;
        _passwordHasher = passwordHasher;
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken = default)
    {
        var normalizedEmail = request.Email.ToLowerInvariant();

        if (await _db.Users.AnyAsync(u => u.Email == normalizedEmail, cancellationToken))
            throw new InvalidOperationException("Email is already registered.");

        var user = new User
        {
            Id           = Guid.NewGuid(),
            Email        = normalizedEmail,
            CreatedAtUtc = DateTime.UtcNow,
        };

        user.PasswordHash = _passwordHasher.HashPassword(user, request.Password);

        _db.Users.Add(user);
        await _db.SaveChangesAsync(cancellationToken);

        return new AuthResponse(user.Id, user.Email, _tokenService.GenerateToken(user.Id, user.Email));
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default)
    {
        var normalizedEmail = request.Email.ToLowerInvariant();

        var user = await _db.Users
            .SingleOrDefaultAsync(u => u.Email == normalizedEmail, cancellationToken)
            ?? throw new UnauthorizedAccessException("Invalid email or password.");

        var result = _passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
        if (result == PasswordVerificationResult.Failed)
            throw new UnauthorizedAccessException("Invalid email or password.");

        return new AuthResponse(user.Id, user.Email, _tokenService.GenerateToken(user.Id, user.Email));
    }
}
