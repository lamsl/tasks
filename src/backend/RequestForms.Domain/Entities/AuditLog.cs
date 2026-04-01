using RequestForms.Domain.Common;

namespace RequestForms.Domain.Entities;

/// <summary>
/// Insert-only audit log. Never updated, never deleted.
/// Designed for external reporting consumption via direct DB read or event stream.
/// </summary>
public class AuditLog : BaseEntity
{
    public DateTimeOffset Timestamp { get; set; }
    public string UserId { get; set; } = string.Empty;
    public string UserName { get; set; } = string.Empty;
    public string UserEmail { get; set; } = string.Empty;
    public string Action { get; set; } = string.Empty;
    public string EntityType { get; set; } = string.Empty;
    public string EntityId { get; set; } = string.Empty;
    public string? OldValuesJson { get; set; }
    public string? NewValuesJson { get; set; }
    public string? IpAddress { get; set; }
    public string? UserAgent { get; set; }
    public string? CorrelationId { get; set; }
    public bool Success { get; set; } = true;
    public string? ErrorMessage { get; set; }

    /// <summary>Extra contextual data (BU id, form title, etc.) serialised as JSON.</summary>
    public string? MetaJson { get; set; }
}
