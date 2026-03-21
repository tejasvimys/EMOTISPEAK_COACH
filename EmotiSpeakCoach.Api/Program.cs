using System.Text;
using EmotiSpeakCoach.Api.Application.Asr;
using EmotiSpeakCoach.Api.Application.Auth;
using EmotiSpeakCoach.Api.Application.Children;
using EmotiSpeakCoach.Api.Application.Scoring;
using EmotiSpeakCoach.Api.Application.Security;
using EmotiSpeakCoach.Api.Application.Sessions;
using EmotiSpeakCoach.Api.Application.SoundTargets;
using EmotiSpeakCoach.Api.Application.Utterances;
using EmotiSpeakCoach.Api.Domain.Entities;
using EmotiSpeakCoach.Api.Infrastructure.Asr;
using EmotiSpeakCoach.Api.Infrastructure.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using Npgsql;

var builder = WebApplication.CreateBuilder(args);

var jwtIssuer = RequireConfiguration(
    builder.Configuration,
    "Jwt:Issuer",
    "Provide it in appsettings or deployment configuration.");
var jwtAudience = RequireConfiguration(
    builder.Configuration,
    "Jwt:Audience",
    "Provide it in appsettings or deployment configuration.");
var jwtSigningKey = RequireConfiguration(
    builder.Configuration,
    "Jwt:SigningKey",
    "Provide it via user secrets locally or a deployment secret provider/environment variable.");
var jwtExpiryMinutes = RequirePositiveIntConfiguration(
    builder.Configuration,
    "Jwt:ExpiryMinutes");

var defaultConnection = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException(
        "Connection string 'DefaultConnection' was not found. Provide it in appsettings or deployment configuration.");
var connectionStringBuilder = new NpgsqlConnectionStringBuilder(defaultConnection);
var serverPassword = RequireConfiguration(
    builder.Configuration,
    "Postgres:Password",
    "Provide it via user secrets locally or a deployment secret provider/environment variable.");
var localPassword = builder.Configuration["Postgres:LocalPassword"];

if (string.IsNullOrWhiteSpace(connectionStringBuilder.Host)
    || string.IsNullOrWhiteSpace(connectionStringBuilder.Database)
    || string.IsNullOrWhiteSpace(connectionStringBuilder.Username))
{
    throw new InvalidOperationException(
        "ConnectionStrings:DefaultConnection must include Host, Database, and Username.");
}

connectionStringBuilder.Password =
    IsLocalHost(connectionStringBuilder.Host) && !string.IsNullOrWhiteSpace(localPassword)
        ? localPassword
        : serverPassword;

// Add services to the container.
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddControllers();
builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
    {
        policy
            .WithOrigins(
                "http://localhost:5173",
                "http://127.0.0.1:5173",
                "http://localhost:4173",
                "http://127.0.0.1:4173",
                "http://localhost:4174",
                "http://127.0.0.1:4174")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "EmotiSpeak Coach API",
        Version = "v1",
    });

    var jwtSecurityScheme = new OpenApiSecurityScheme
    {
        Scheme = "bearer",
        BearerFormat = "JWT",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.Http,
        Description = "Paste a JWT bearer token to authorize requests.",
    };
    var jwtSecuritySchemeReference = new OpenApiSecuritySchemeReference(
        JwtBearerDefaults.AuthenticationScheme,
        hostDocument: null,
        externalResource: null);

    options.AddSecurityDefinition(JwtBearerDefaults.AuthenticationScheme, jwtSecurityScheme);
    options.AddSecurityRequirement(_ => new OpenApiSecurityRequirement
    {
        [jwtSecuritySchemeReference] = new List<string>()
    });
});

// Configure EmotiSpeakDbContext with PostgreSQL using connection string "DefaultConnection".
builder.Services.AddDbContext<EmotiSpeakDbContext>(options =>
    options.UseNpgsql(connectionStringBuilder.ConnectionString));

// Configure JWT bearer authentication for EmotiSpeak Coach.
// Requirements:
// - Read Jwt:Issuer, Jwt:Audience, Jwt:SigningKey from configuration.
// - Use JwtBearerDefaults.AuthenticationScheme as default.
// - Validate issuer, audience, lifetime, and signing key.
// - Use a short clock skew (1 minute).
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer           = true,
            ValidateAudience         = true,
            ValidateLifetime         = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer              = jwtIssuer,
            ValidAudience            = jwtAudience,
            IssuerSigningKey         = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtSigningKey)),
            ClockSkew = TimeSpan.FromMinutes(1),
        };
    });
builder.Services.AddAuthorization();

// Register JwtTokenService for creating access tokens.
builder.Services.AddScoped<JwtTokenService>();

// Register AuthService as IAuthService.
builder.Services.AddScoped<IAuthService, AuthService>();

// Register ChildService as IChildService.
builder.Services.AddScoped<IChildService, ChildService>();
builder.Services.AddScoped<ISoundTargetService, SoundTargetService>();

builder.Services.AddScoped<ISessionService, SessionService>();
builder.Services.AddScoped<IUtteranceService, UtteranceService>();
builder.Services.AddScoped<IAsrService, AzureAsrService>();
builder.Services.AddScoped<IAsrUtteranceService, AsrUtteranceService>();
builder.Services.AddScoped<IAccuracyScoringService, SimpleAccuracyScoringService>();

builder.Services.AddScoped<IPasswordHasher<User>, PasswordHasher<User>>();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Apply migrations and seed initial data at startup in Development.
if (app.Environment.IsDevelopment())
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<EmotiSpeakDbContext>();
    await db.Database.MigrateAsync();
    await SeedData.EnsureSeedDataAsync(db);
}

app.UseHttpsRedirection();
app.UseCors("Frontend");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

var summaries = new[]
{
    "Freezing", "Bracing", "Chilly", "Cool", "Mild", "Warm", "Balmy", "Hot", "Sweltering", "Scorching"
};

app.MapGet("/weatherforecast", () =>
{
    var forecast =  Enumerable.Range(1, 5).Select(index =>
        new WeatherForecast
        (
            DateOnly.FromDateTime(DateTime.Now.AddDays(index)),
            Random.Shared.Next(-20, 55),
            summaries[Random.Shared.Next(summaries.Length)]
        ))
        .ToArray();
    return forecast;
})
.WithName("GetWeatherForecast");

app.Run();

static string RequireConfiguration(IConfiguration configuration, string key, string guidance)
{
    var value = configuration[key];

    if (!string.IsNullOrWhiteSpace(value))
    {
        return value;
    }

    throw new InvalidOperationException($"Configuration value '{key}' is required. {guidance}");
}

static int RequirePositiveIntConfiguration(IConfiguration configuration, string key)
{
    var rawValue = RequireConfiguration(configuration, key, "Provide a positive integer value.");

    if (int.TryParse(rawValue, out var parsedValue) && parsedValue > 0)
    {
        return parsedValue;
    }

    throw new InvalidOperationException($"Configuration value '{key}' must be a positive integer.");
}

static bool IsLocalHost(string host)
{
    return host.Equals("localhost", StringComparison.OrdinalIgnoreCase)
        || host.Equals("127.0.0.1", StringComparison.OrdinalIgnoreCase)
        || host.Equals("::1", StringComparison.OrdinalIgnoreCase);
}

record WeatherForecast(DateOnly Date, int TemperatureC, string? Summary)
{
    public int TemperatureF => 32 + (int)(TemperatureC / 0.5556);
}
