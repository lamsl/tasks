using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using RequestForms.Application.Common.Interfaces;

namespace RequestForms.Infrastructure.Services;

public class CurrentUserService : ICurrentUserService
{
    private readonly IHttpContextAccessor _httpContextAccessor;

    public CurrentUserService(IHttpContextAccessor httpContextAccessor)
        => _httpContextAccessor = httpContextAccessor;

    private ClaimsPrincipal? User => _httpContextAccessor.HttpContext?.User;

    public string UserId =>
        User?.FindFirst(ClaimTypes.NameIdentifier)?.Value
        ?? User?.FindFirst("sub")?.Value
        ?? string.Empty;

    public string UserName =>
        User?.FindFirst(ClaimTypes.Name)?.Value
        ?? User?.FindFirst("name")?.Value
        ?? User?.FindFirst(ClaimTypes.Email)?.Value
        ?? string.Empty;

    public string UserEmail =>
        User?.FindFirst(ClaimTypes.Email)?.Value
        ?? User?.FindFirst("email")?.Value
        ?? string.Empty;

    public string? IpAddress =>
        _httpContextAccessor.HttpContext?.Connection?.RemoteIpAddress?.ToString();

    public string? UserAgent =>
        _httpContextAccessor.HttpContext?.Request.Headers["User-Agent"].FirstOrDefault();

    public IReadOnlyList<Guid> BusinessUnitIds
    {
        get
        {
            var claims = User?.FindAll("business_unit_id") ?? Enumerable.Empty<Claim>();
            return claims
                .Select(c => Guid.TryParse(c.Value, out var id) ? id : Guid.Empty)
                .Where(id => id != Guid.Empty)
                .ToList()
                .AsReadOnly();
        }
    }

    public bool IsAuthenticated => User?.Identity?.IsAuthenticated ?? false;
}
