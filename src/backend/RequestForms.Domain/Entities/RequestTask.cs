using RequestForms.Domain.Common;
using RequestForms.Domain.Enums;

namespace RequestForms.Domain.Entities;

public class RequestTask : AuditableEntity
{
    public Guid RequestFormId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }

    /// <summary>User the task is directly assigned to (nullable — may be BU-level only).</summary>
    public string? AssignedToUserId { get; set; }
    public string? AssignedToUserName { get; set; }

    public Guid AssignedToBusinessUnitId { get; set; }

    public RequestTaskStatus Status { get; set; } = RequestTaskStatus.Pending;
    public DateTimeOffset? DueDate { get; set; }
    public string? CompletionNote { get; set; }
    public DateTimeOffset? CompletedAt { get; set; }
    public string? CompletedBy { get; set; }
    public string? CompletedByName { get; set; }

    public RequestForm RequestForm { get; set; } = null!;
    public BusinessUnit AssignedToBusinessUnit { get; set; } = null!;
}
