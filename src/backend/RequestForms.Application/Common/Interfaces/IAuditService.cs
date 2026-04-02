namespace RequestForms.Application.Common.Interfaces;

public interface IAuditService
{
    Task LogAsync(
        string action,
        string entityType,
        string entityId,
        object? oldValues = null,
        object? newValues = null,
        object? meta = null,
        bool success = true,
        string? errorMessage = null,
        CancellationToken cancellationToken = default);
}
