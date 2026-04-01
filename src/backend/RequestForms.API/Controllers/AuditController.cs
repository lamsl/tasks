using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RequestForms.Application.AuditLogs.Queries;

namespace RequestForms.API.Controllers;

[ApiController]
[Route("api/audit")]
[Authorize(Roles = "Admin,Auditor")]
public class AuditController : ControllerBase
{
    private readonly ISender _sender;
    public AuditController(ISender sender) => _sender = sender;

    [HttpGet]
    public async Task<IActionResult> GetAuditLogs(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50,
        [FromQuery] string? entityType = null,
        [FromQuery] string? entityId = null,
        [FromQuery] string? userId = null,
        [FromQuery] DateTimeOffset? from = null,
        [FromQuery] DateTimeOffset? to = null,
        CancellationToken ct = default)
    {
        var result = await _sender.Send(
            new GetAuditLogsQuery(page, pageSize, entityType, entityId, userId, from, to), ct);
        return Ok(result);
    }
}
