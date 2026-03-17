using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;

namespace EmotiSpeakCoach.Api.Application.Security;

// Service responsible for generating JWT access tokens for authenticated users.
public class JwtTokenService
{
    private readonly IConfiguration _configuration;
    private readonly string _issuer;
    private readonly string _audience;
    private readonly string _signingKey;
    private readonly int _expiryMinutes;

    public JwtTokenService(IConfiguration configuration)
    {
        _configuration = configuration;
        _issuer = RequireConfiguration("Jwt:Issuer");
        _audience = RequireConfiguration("Jwt:Audience");
        _signingKey = RequireConfiguration("Jwt:SigningKey");

        var expiryValue = RequireConfiguration("Jwt:ExpiryMinutes");
        if (!int.TryParse(expiryValue, out _expiryMinutes) || _expiryMinutes <= 0)
        {
            throw new InvalidOperationException("Jwt:ExpiryMinutes must be a positive integer.");
        }
    }

    // Generates a signed JWT for the given user.
    // Claims: sub = userId, email = email, jti = unique token id.
    public string GenerateToken(Guid userId, string email)
    {
        var key         = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_signingKey));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub,   userId.ToString()),
            new Claim(JwtRegisteredClaimNames.Email, email),
            new Claim(JwtRegisteredClaimNames.Jti,   Guid.NewGuid().ToString()),
        };

        var now   = DateTime.UtcNow;
        var token = new JwtSecurityToken(
            issuer:             _issuer,
            audience:           _audience,
            claims:             claims,
            notBefore:          now,
            expires:            now.AddMinutes(_expiryMinutes),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private string RequireConfiguration(string key)
    {
        return _configuration[key]
            ?? throw new InvalidOperationException($"{key} not configured.");
    }
}
