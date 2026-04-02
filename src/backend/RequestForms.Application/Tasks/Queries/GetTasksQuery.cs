using MediatR;
using Microsoft.EntityFrameworkCore;
using RequestForms.Application.Common.Interfaces;
using RequestForms.Application.Common.Models;
using RequestForms.Domain.Enums;

namespace RequestForms.Application.Tasks.Queries;

public enum TaskListScope { Personal, BusinessUnit, All }

public record GetTasksQuery(
    TaskListScope Scope,
    int PageNumber = 1,
    int PageSize = 20,
    RequestTaskStatus? Status = null,
    Guid? BusinessUnitId = null,
    string? Search = null
) : IRequest<PaginatedList<TaskListItemDto>>;

public class TaskListItemDto
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public RequestTaskStatus Status { get; set; }
    public string StatusLabel => Status.ToString();
    public string? AssignedToUserName { get; set; }
    public Guid AssignedToBusinessUnitId { get; set; }
    public string BusinessUnitName { get; set; } = string.Empty;
    public Guid RequestFormId { get; set; }
    public string RequestFormTitle { get; set; } = string.Empty;
    public string FormStatus { get; set; } = string.Empty;
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset? DueDate { get; set; }
    public DateTimeOffset? CompletedAt { get; set; }
    public string CreatedByName { get; set; } = string.Empty;
}

public class GetTasksQueryHandler : IRequestHandler<GetTasksQuery, PaginatedList<TaskListItemDto>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _user;

    public GetTasksQueryHandler(IApplicationDbContext context, ICurrentUserService user)
    {
        _context = context;
        _user = user;
    }

    public async Task<PaginatedList<TaskListItemDto>> Handle(
        GetTasksQuery request, CancellationToken cancellationToken)
    {
        var query = _context.RequestTasks
            .AsNoTracking()
            .Include(t => t.RequestForm)
            .Include(t => t.AssignedToBusinessUnit)
            .AsQueryable();

        // Scope filtering
        switch (request.Scope)
        {
            case TaskListScope.Personal:
                query = query.Where(t => t.AssignedToUserId == _user.UserId);
                break;
            case TaskListScope.BusinessUnit:
                var buIds = _user.BusinessUnitIds;
                var filterId = request.BusinessUnitId ?? (buIds.Count > 0 ? buIds[0] : Guid.Empty);
                query = query.Where(t => t.AssignedToBusinessUnitId == filterId);
                break;
            case TaskListScope.All:
                if (request.BusinessUnitId.HasValue)
                    query = query.Where(t => t.AssignedToBusinessUnitId == request.BusinessUnitId.Value);
                break;
        }

        if (request.Status.HasValue)
            query = query.Where(t => t.Status == request.Status.Value);

        if (!string.IsNullOrWhiteSpace(request.Search))
            query = query.Where(t => t.Title.Contains(request.Search)
                || t.RequestForm.Title.Contains(request.Search));

        var projected = query
            .OrderBy(t => t.Status == RequestTaskStatus.InProgress ? 0 : t.Status == RequestTaskStatus.Pending ? 1 : 2)
            .ThenByDescending(t => t.CreatedAt)
            .Select(t => new TaskListItemDto
            {
                Id = t.Id,
                Title = t.Title,
                Status = t.Status,
                AssignedToUserName = t.AssignedToUserName,
                AssignedToBusinessUnitId = t.AssignedToBusinessUnitId,
                BusinessUnitName = t.AssignedToBusinessUnit.Name,
                RequestFormId = t.RequestFormId,
                RequestFormTitle = t.RequestForm.Title,
                FormStatus = t.RequestForm.Status.ToString(),
                CreatedAt = t.CreatedAt,
                DueDate = t.DueDate,
                CompletedAt = t.CompletedAt,
                CreatedByName = t.CreatedByName
            });

        return await PaginatedList<TaskListItemDto>.CreateAsync(
            projected, request.PageNumber, request.PageSize, cancellationToken);
    }
}
