using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RequestForms.Application.Tasks.Queries;
using RequestForms.Domain.Enums;

namespace RequestForms.API.Controllers;

[ApiController]
[Route("api/tasks")]
[Authorize]
public class TasksController : ControllerBase
{
    private readonly ISender _sender;
    public TasksController(ISender sender) => _sender = sender;

    /// <summary>My personal tasks — assigned to the calling user.</summary>
    [HttpGet("my")]
    public async Task<IActionResult> GetMyTasks(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] RequestTaskStatus? status = null,
        [FromQuery] string? search = null,
        CancellationToken ct = default)
    {
        var result = await _sender.Send(new GetTasksQuery(TaskListScope.Personal, page, pageSize, status, null, search), ct);
        return Ok(result);
    }

    /// <summary>Tasks belonging to a specific business unit.</summary>
    [HttpGet("business-unit/{businessUnitId:guid}")]
    public async Task<IActionResult> GetBusinessUnitTasks(
        Guid businessUnitId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] RequestTaskStatus? status = null,
        [FromQuery] string? search = null,
        CancellationToken ct = default)
    {
        var result = await _sender.Send(new GetTasksQuery(TaskListScope.BusinessUnit, page, pageSize, status, businessUnitId, search), ct);
        return Ok(result);
    }

    /// <summary>Organisation-wide task overview.</summary>
    [HttpGet("all")]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<IActionResult> GetAllTasks(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] RequestTaskStatus? status = null,
        [FromQuery] Guid? businessUnitId = null,
        [FromQuery] string? search = null,
        CancellationToken ct = default)
    {
        var result = await _sender.Send(new GetTasksQuery(TaskListScope.All, page, pageSize, status, businessUnitId, search), ct);
        return Ok(result);
    }

    /// <summary>Aggregate counts for dashboard widgets.</summary>
    [HttpGet("stats")]
    public async Task<IActionResult> GetStats(
        [FromQuery] Guid? businessUnitId = null,
        CancellationToken ct = default)
    {
        var result = await _sender.Send(new GetTaskStatsQuery(businessUnitId), ct);
        return Ok(result);
    }
}
