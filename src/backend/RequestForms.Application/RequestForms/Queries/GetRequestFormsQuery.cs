using MediatR;
using Microsoft.EntityFrameworkCore;
using RequestForms.Application.Common.Interfaces;
using RequestForms.Application.Common.Models;
using RequestForms.Domain.Enums;

namespace RequestForms.Application.RequestForms.Queries;

public record GetRequestFormsQuery(
    int PageNumber = 1,
    int PageSize = 20,
    string? Search = null,
    FormStatus? Status = null,
    Guid? BusinessUnitId = null
) : IRequest<PaginatedList<RequestFormSummaryDto>>;

public class RequestFormSummaryDto
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public FormStatus Status { get; set; }
    public string StatusLabel => Status.ToString();
    public string FormTemplateName { get; set; } = string.Empty;
    public string CurrentBusinessUnitName { get; set; } = string.Empty;
    public Guid CurrentBusinessUnitId { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public string CreatedByName { get; set; } = string.Empty;
    public DateTimeOffset? LastModifiedAt { get; set; }
    public int HopCount { get; set; }
}

public class GetRequestFormsQueryHandler : IRequestHandler<GetRequestFormsQuery, PaginatedList<RequestFormSummaryDto>>
{
    private readonly IApplicationDbContext _context;

    public GetRequestFormsQueryHandler(IApplicationDbContext context) => _context = context;

    public async Task<PaginatedList<RequestFormSummaryDto>> Handle(
        GetRequestFormsQuery request, CancellationToken cancellationToken)
    {
        var query = _context.RequestForms
            .AsNoTracking()
            .Include(f => f.FormTemplate)
            .Include(f => f.CurrentBusinessUnit)
            .AsQueryable();

        if (request.Status.HasValue)
            query = query.Where(f => f.Status == request.Status.Value);

        if (request.BusinessUnitId.HasValue)
            query = query.Where(f => f.CurrentBusinessUnitId == request.BusinessUnitId.Value);

        if (!string.IsNullOrWhiteSpace(request.Search))
            query = query.Where(f => f.Title.Contains(request.Search));

        var projected = query
            .OrderByDescending(f => f.LastModifiedAt ?? f.CreatedAt)
            .Select(f => new RequestFormSummaryDto
            {
                Id = f.Id,
                Title = f.Title,
                Description = f.Description,
                Status = f.Status,
                FormTemplateName = f.FormTemplate.Name,
                CurrentBusinessUnitName = f.CurrentBusinessUnit.Name,
                CurrentBusinessUnitId = f.CurrentBusinessUnitId,
                CreatedAt = f.CreatedAt,
                CreatedByName = f.CreatedByName,
                LastModifiedAt = f.LastModifiedAt
            });

        return await PaginatedList<RequestFormSummaryDto>.CreateAsync(
            projected, request.PageNumber, request.PageSize, cancellationToken);
    }
}
