using RequestForms.Domain.Common;

namespace RequestForms.Domain.Entities;

/// <summary>
/// Immutable record of every BU-to-BU handoff. Never deleted, never updated.
/// </summary>
public class FormRouting : BaseEntity
{
    public Guid RequestFormId { get; set; }
    public Guid FromBusinessUnitId { get; set; }
    public Guid ToBusinessUnitId { get; set; }
    public string ForwardedByUserId { get; set; } = string.Empty;
    public string ForwardedByUserName { get; set; } = string.Empty;
    public DateTimeOffset ForwardedAt { get; set; }
    public string? Note { get; set; }

    public RequestForm RequestForm { get; set; } = null!;
    public BusinessUnit FromBusinessUnit { get; set; } = null!;
    public BusinessUnit ToBusinessUnit { get; set; } = null!;
}
