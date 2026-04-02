using RequestForms.Domain.Common;

namespace RequestForms.Domain.Entities;

public class BusinessUnit : AuditableEntity
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid? ParentId { get; set; }
    public bool IsActive { get; set; } = true;

    public BusinessUnit? Parent { get; set; }
    public ICollection<BusinessUnit> Children { get; set; } = new List<BusinessUnit>();
    public ICollection<UserBusinessUnit> UserBusinessUnits { get; set; } = new List<UserBusinessUnit>();
}

public class UserBusinessUnit : BaseEntity
{
    public string UserId { get; set; } = string.Empty;
    public string UserName { get; set; } = string.Empty;
    public Guid BusinessUnitId { get; set; }
    public bool IsManager { get; set; }
    public DateTimeOffset AssignedAt { get; set; }

    public BusinessUnit BusinessUnit { get; set; } = null!;
}
