using MediatR;
using Microsoft.EntityFrameworkCore;
using RequestForms.Application.Common.Interfaces;
using RequestForms.Domain.Enums;

namespace RequestForms.Application.Tasks.Queries;

public record GetTaskStatsQuery(Guid? BusinessUnitId = null) : IRequest<TaskStatsDto>;

public class TaskStatsDto
{
    public int TotalPending { get; set; }
    public int TotalInProgress { get; set; }
    public int TotalForwarded { get; set; }
    public int TotalCompleted { get; set; }
    public int TotalRejected { get; set; }
    public List<BuTaskStatDto> ByBusinessUnit { get; set; } = new();
}

public class BuTaskStatDto
{
    public Guid BusinessUnitId { get; set; }
    public string BusinessUnitName { get; set; } = string.Empty;
    public int Pending { get; set; }
    public int InProgress { get; set; }
    public int Completed { get; set; }
}

public class GetTaskStatsQueryHandler : IRequestHandler<GetTaskStatsQuery, TaskStatsDto>
{
    private readonly IApplicationDbContext _context;

    public GetTaskStatsQueryHandler(IApplicationDbContext context) => _context = context;

    public async Task<TaskStatsDto> Handle(GetTaskStatsQuery request, CancellationToken cancellationToken)
    {
        var query = _context.RequestTasks.AsNoTracking();
        if (request.BusinessUnitId.HasValue)
            query = query.Where(t => t.AssignedToBusinessUnitId == request.BusinessUnitId.Value);

        var stats = await query
            .GroupBy(t => t.Status)
            .Select(g => new { Status = g.Key, Count = g.Count() })
            .ToListAsync(cancellationToken);

        var byBu = await query
            .Where(t => t.Status == RequestTaskStatus.Pending || t.Status == RequestTaskStatus.InProgress || t.Status == RequestTaskStatus.Completed)
            .Include(t => t.AssignedToBusinessUnit)
            .GroupBy(t => new { t.AssignedToBusinessUnitId, t.AssignedToBusinessUnit.Name, t.Status })
            .Select(g => new { g.Key.AssignedToBusinessUnitId, g.Key.Name, g.Key.Status, Count = g.Count() })
            .ToListAsync(cancellationToken);

        var buGroups = byBu
            .GroupBy(x => new { x.AssignedToBusinessUnitId, x.Name })
            .Select(g => new BuTaskStatDto
            {
                BusinessUnitId = g.Key.AssignedToBusinessUnitId,
                BusinessUnitName = g.Key.Name,
                Pending = g.FirstOrDefault(x => x.Status == RequestTaskStatus.Pending)?.Count ?? 0,
                InProgress = g.FirstOrDefault(x => x.Status == RequestTaskStatus.InProgress)?.Count ?? 0,
                Completed = g.FirstOrDefault(x => x.Status == RequestTaskStatus.Completed)?.Count ?? 0
            }).ToList();

        return new TaskStatsDto
        {
            TotalPending = stats.FirstOrDefault(s => s.Status == RequestTaskStatus.Pending)?.Count ?? 0,
            TotalInProgress = stats.FirstOrDefault(s => s.Status == RequestTaskStatus.InProgress)?.Count ?? 0,
            TotalForwarded = stats.FirstOrDefault(s => s.Status == RequestTaskStatus.Forwarded)?.Count ?? 0,
            TotalCompleted = stats.FirstOrDefault(s => s.Status == RequestTaskStatus.Completed)?.Count ?? 0,
            TotalRejected = stats.FirstOrDefault(s => s.Status == RequestTaskStatus.Rejected)?.Count ?? 0,
            ByBusinessUnit = buGroups
        };
    }
}
