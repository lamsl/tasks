using RequestForms.Domain.Common;
using RequestForms.Domain.Enums;

namespace RequestForms.Domain.Entities;

public class RequestForm : AuditableEntity
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid FormTemplateId { get; set; }
    public int FormTemplateVersion { get; set; }
    public FormStatus Status { get; set; } = FormStatus.Draft;

    /// <summary>JSON dictionary of fieldKey → value for all submitted field values.</summary>
    public string DataJson { get; set; } = "{}";

    public Guid CurrentBusinessUnitId { get; set; }

    /// <summary>Ordered list of BU IDs this form has visited (JSON array of Guids).</summary>
    public string RoutingHistoryJson { get; set; } = "[]";

    public string? CompletionNote { get; set; }
    public DateTimeOffset? CompletedAt { get; set; }

    public FormTemplate FormTemplate { get; set; } = null!;
    public BusinessUnit CurrentBusinessUnit { get; set; } = null!;
    public ICollection<RequestTask> Tasks { get; set; } = new List<RequestTask>();
    public ICollection<FormRouting> RoutingEntries { get; set; } = new List<FormRouting>();
}
