using RequestForms.Domain.Common;
using RequestForms.Domain.Enums;

namespace RequestForms.Domain.Entities;

/// <summary>
/// A versioned, configurable form definition. Schema is stored as JSON
/// following the internal FieldDefinition contract (see FormFieldDefinition).
/// </summary>
public class FormTemplate : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int Version { get; set; } = 1;
    public bool IsActive { get; set; } = true;
    public bool IsPublished { get; set; }

    /// <summary>JSON array of FormFieldDefinition objects.</summary>
    public string SchemaJson { get; set; } = "[]";

    /// <summary>Optional default routing: ordered BU Ids to pre-populate the routing chain.</summary>
    public string? DefaultRoutingJson { get; set; }

    public ICollection<RequestForm> RequestForms { get; set; } = new List<RequestForm>();
}

/// <summary>Strongly-typed representation of a single field in the schema (not stored separately).</summary>
public class FormFieldDefinition
{
    public string Key { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
    public FieldType Type { get; set; }
    public bool Required { get; set; }
    public int Order { get; set; }
    public string? Placeholder { get; set; }
    public string? HelpText { get; set; }
    public int? MinLength { get; set; }
    public int? MaxLength { get; set; }
    public decimal? MinValue { get; set; }
    public decimal? MaxValue { get; set; }

    /// <summary>For Dropdown / MultiSelect: array of { value, label } objects.</summary>
    public List<SelectOption>? Options { get; set; }

    public bool ReadOnly { get; set; }
    public string? DefaultValue { get; set; }
    public string? ValidationRegex { get; set; }
    public string? ValidationMessage { get; set; }

    /// <summary>Conditional visibility: "fieldKey:value" notation.</summary>
    public string? ShowWhen { get; set; }
}

public class SelectOption
{
    public string Value { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
}
