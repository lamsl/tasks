using MediatR;
using Microsoft.EntityFrameworkCore;
using RequestForms.Application.Common.Interfaces;
using RequestForms.Domain.Enums;

namespace RequestForms.Application.RequestForms.Queries;

public record GetRequestFormByIdQuery(Guid Id) : IRequest<RequestFormDetailDto>;

public class RequestFormDetailDto
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public FormStatus Status { get; set; }
    public string StatusLabel => Status.ToString();
    public Guid FormTemplateId { get; set; }
    public string FormTemplateName { get; set; } = string.Empty;
    public int FormTemplateVersion { get; set; }
    public string SchemaJson { get; set; } = "[]";
    public string DataJson { get; set; } = "{}";
    public Guid CurrentBusinessUnitId { get; set; }
    public string CurrentBusinessUnitName { get; set; } = string.Empty;
    public string RoutingHistoryJson { get; set; } = "[]";
    public string? CompletionNote { get; set; }
    public DateTimeOffset? CompletedAt { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public string CreatedBy { get; set; } = string.Empty;
    public string CreatedByName { get; set; } = string.Empty;
    public DateTimeOffset? LastModifiedAt { get; set; }
    public List<RoutingEntryDto> RoutingEntries { get; set; } = new();
    public List<TaskSummaryDto> Tasks { get; set; } = new();
}

public class RoutingEntryDto
{
    public Guid Id { get; set; }
    public string FromBusinessUnitName { get; set; } = string.Empty;
    public string ToBusinessUnitName { get; set; } = string.Empty;
    public string ForwardedByUserName { get; set; } = string.Empty;
    public DateTimeOffset ForwardedAt { get; set; }
    public string? Note { get; set; }
}

public class TaskSummaryDto
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public RequestTaskStatus Status { get; set; }
    public string StatusLabel => Status.ToString();
    public string? AssignedToUserName { get; set; }
    public string BusinessUnitName { get; set; } = string.Empty;
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset? CompletedAt { get; set; }
}

public class GetRequestFormByIdQueryHandler : IRequestHandler<GetRequestFormByIdQuery, RequestFormDetailDto>
{
    private readonly IApplicationDbContext _context;

    public GetRequestFormByIdQueryHandler(IApplicationDbContext context) => _context = context;

    public async Task<RequestFormDetailDto> Handle(GetRequestFormByIdQuery request, CancellationToken cancellationToken)
    {
        var form = await _context.RequestForms
            .AsNoTracking()
            .Include(f => f.FormTemplate)
            .Include(f => f.CurrentBusinessUnit)
            .Include(f => f.RoutingEntries)
                .ThenInclude(r => r.FromBusinessUnit)
            .Include(f => f.RoutingEntries)
                .ThenInclude(r => r.ToBusinessUnit)
            .Include(f => f.Tasks)
                .ThenInclude(t => t.AssignedToBusinessUnit)
            .FirstOrDefaultAsync(f => f.Id == request.Id, cancellationToken)
            ?? throw new KeyNotFoundException($"RequestForm {request.Id} not found.");

        return new RequestFormDetailDto
        {
            Id = form.Id,
            Title = form.Title,
            Description = form.Description,
            Status = form.Status,
            FormTemplateId = form.FormTemplateId,
            FormTemplateName = form.FormTemplate.Name,
            FormTemplateVersion = form.FormTemplateVersion,
            SchemaJson = form.FormTemplate.SchemaJson,
            DataJson = form.DataJson,
            CurrentBusinessUnitId = form.CurrentBusinessUnitId,
            CurrentBusinessUnitName = form.CurrentBusinessUnit.Name,
            RoutingHistoryJson = form.RoutingHistoryJson,
            CompletionNote = form.CompletionNote,
            CompletedAt = form.CompletedAt,
            CreatedAt = form.CreatedAt,
            CreatedBy = form.CreatedBy,
            CreatedByName = form.CreatedByName,
            LastModifiedAt = form.LastModifiedAt,
            RoutingEntries = form.RoutingEntries
                .OrderBy(r => r.ForwardedAt)
                .Select(r => new RoutingEntryDto
                {
                    Id = r.Id,
                    FromBusinessUnitName = r.FromBusinessUnit.Name,
                    ToBusinessUnitName = r.ToBusinessUnit.Name,
                    ForwardedByUserName = r.ForwardedByUserName,
                    ForwardedAt = r.ForwardedAt,
                    Note = r.Note
                }).ToList(),
            Tasks = form.Tasks
                .OrderBy(t => t.CreatedAt)
                .Select(t => new TaskSummaryDto
                {
                    Id = t.Id,
                    Title = t.Title,
                    Status = t.Status,
                    AssignedToUserName = t.AssignedToUserName,
                    BusinessUnitName = t.AssignedToBusinessUnit.Name,
                    CreatedAt = t.CreatedAt,
                    CompletedAt = t.CompletedAt
                }).ToList()
        };
    }
}
