using MediatR;
using Microsoft.EntityFrameworkCore;
using RequestForms.Application.Common.Interfaces;

namespace RequestForms.Application.FormTemplates.Queries;

public record GetFormTemplateByIdQuery(Guid Id) : IRequest<FormTemplateDto>;

public class GetFormTemplateByIdQueryHandler : IRequestHandler<GetFormTemplateByIdQuery, FormTemplateDto>
{
    private readonly IApplicationDbContext _context;

    public GetFormTemplateByIdQueryHandler(IApplicationDbContext context) => _context = context;

    public async Task<FormTemplateDto> Handle(GetFormTemplateByIdQuery request, CancellationToken cancellationToken)
    {
        var t = await _context.FormTemplates
            .AsNoTracking()
            .FirstOrDefaultAsync(t => t.Id == request.Id, cancellationToken)
            ?? throw new KeyNotFoundException($"FormTemplate {request.Id} not found.");

        return new FormTemplateDto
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
        };
    }
}
