using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using RequestForms.Application.Common.Interfaces;
using RequestForms.Domain.Entities;

namespace RequestForms.Infrastructure.Services;

public class AuditService : IAuditService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ICurrentUserService _currentUser;

    private static readonly JsonSerializerOptions _jsonOptions = new()
    {
        WriteIndented = false,
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    public AuditService(IServiceScopeFactory scopeFactory, ICurrentUserService currentUser)
    {
        _scopeFactory = scopeFactory;
        _currentUser = currentUser;
    }

    public async Task LogAsync(
        string action,
        string entityType,
        string entityId,
        object? oldValues = null,
        object? newValues = null,
        object? meta = null,
        bool success = true,
        string? errorMessage = null,
        CancellationToken cancellationToken = default)
    {
        // Use a fresh scope so audit writes never interfere with the calling unit-of-work
        using var scope = _scopeFactory.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<IApplicationDbContext>();

        var log = new AuditLog
        {
            Timestamp = DateTimeOffset.UtcNow,
            UserId = _currentUser.UserId,
            UserName = _currentUser.UserName,
            UserEmail = _currentUser.UserEmail,
            Action = action,
            EntityType = entityType,
            EntityId = entityId,
            OldValuesJson = oldValues is null ? null : JsonSerializer.Serialize(oldValues, _jsonOptions),
            NewValuesJson = newValues is null ? null : JsonSerializer.Serialize(newValues, _jsonOptions),
            MetaJson = meta is null ? null : JsonSerializer.Serialize(meta, _jsonOptions),
            IpAddress = _currentUser.IpAddress,
            UserAgent = _currentUser.UserAgent,
            Success = success,
            ErrorMessage = errorMessage,
            CorrelationId = Guid.NewGuid().ToString("N")
        };

        context.AuditLogs.Add(log);
        await context.SaveChangesAsync(cancellationToken);
    }
}
