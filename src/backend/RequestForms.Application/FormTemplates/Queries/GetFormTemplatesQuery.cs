using MediatR;
using Microsoft.EntityFrameworkCore;
using RequestForms.Application.Common.Interfaces;
using RequestForms.Application.Common.Models;

namespace RequestForms.Application.FormTemplates.Queries;

public record GetFormTemplatesQuery(
    int PageNumber = 1,
    int PageSize = 20,
    string? Search = null,
    bool ActiveOnly = true
) : IRequest<PaginatedList<FormTemplateDto>>;

public class FormTemplateDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int Version { get; set; }
    public bool IsActive { get; set; }
    public bool IsPublished { get; set; }
    public string SchemaJson { get; set; } = "[]";
    public string? DefaultRoutingJson { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public string CreatedByName { get; set; } = string.Empty;
    public DateTimeOffset? LastModifiedAt { get; set; }
}

public class GetFormTemplatesQueryHandler : IRequestHandler<GetFormTemplatesQuery, PaginatedList<FormTemplateDto>>
{
    private readonly IApplicationDbContext _context;

    public GetFormTemplatesQueryHandler(IApplicationDbContext context) => _context = context;

    public async Task<PaginatedList<FormTemplateDto>> Handle(
        GetFormTemplatesQuery request, CancellationToken cancellationToken)
    {
        var query = _context.FormTemplates.AsNoTracking();

        if (request.ActiveOnly)
            query = query.Where(t => t.IsActive);

        if (!string.IsNullOrWhiteSpace(request.Search))
            query = query.Where(t => t.Name.Contains(request.Search) || (t.Description != null && t.Description.Contains(request.Search)));

        var projected = query
            .OrderByDescending(t => t.LastModifiedAt ?? t.CreatedAt)
            .Select(t => new FormTemplateDto
            {
                Id = t.Id,
                Name = t.Name,
                Description = t.Description,
                Version = t.Version,
                IsActive = t.IsActive,
                IsPublished = t.IsPublished,
                SchemaJson = t.SchemaJson,
                DefaultRoutingJson = t.DefaultRoutingJson,
                CreatedAt = t.CreatedAt,
                CreatedByName = t.CreatedByName,
                LastModifiedAt = t.LastModifiedAt
            });

        return await PaginatedList<FormTemplateDto>.CreateAsync(projected, request.PageNumber, request.PageSize, cancellationToken);
    }
}
