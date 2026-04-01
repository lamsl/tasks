using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RequestForms.Application.RequestForms.Commands;
using RequestForms.Application.RequestForms.Queries;
using RequestForms.Domain.Enums;

namespace RequestForms.API.Controllers;

[ApiController]
[Route("api/request-forms")]
[Authorize]
public class RequestFormsController : ControllerBase
{
    private readonly ISender _sender;
    public RequestFormsController(ISender sender) => _sender = sender;

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? search = null,
        [FromQuery] FormStatus? status = null,
        [FromQuery] Guid? businessUnitId = null,
        CancellationToken ct = default)
    {
        var result = await _sender.Send(new GetRequestFormsQuery(page, pageSize, search, status, businessUnitId), ct);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await _sender.Send(new GetRequestFormByIdQuery(id), ct);
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateRequestFormCommand command, CancellationToken ct)
    {
        var id = await _sender.Send(command, ct);
        return CreatedAtAction(nameof(GetById), new { id }, new { id });
    }

    [HttpPut("{id:guid}/data")]
    public async Task<IActionResult> UpdateData(Guid id, [FromBody] UpdateDataRequest request, CancellationToken ct)
    {
        await _sender.Send(new UpdateRequestFormDataCommand(id, request.DataJson), ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/submit")]
    public async Task<IActionResult> Submit(Guid id, [FromBody] SubmitRequest request, CancellationToken ct)
    {
        await _sender.Send(new SubmitRequestFormCommand(id, request.DataJson), ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/forward")]
    public async Task<IActionResult> Forward(Guid id, [FromBody] ForwardRequest request, CancellationToken ct)
    {
        await _sender.Send(new ForwardRequestFormCommand(
            id, request.ToBusinessUnitId, request.Note,
            request.AssignedToUserId, request.AssignedToUserName), ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/complete")]
    public async Task<IActionResult> Complete(Guid id, [FromBody] CompleteRequest request, CancellationToken ct)
    {
        await _sender.Send(new CompleteRequestFormCommand(id, request.Note, false), ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/reject")]
    public async Task<IActionResult> Reject(Guid id, [FromBody] CompleteRequest request, CancellationToken ct)
    {
        await _sender.Send(new CompleteRequestFormCommand(id, request.Note, true), ct);
        return NoContent();
    }
}

public record UpdateDataRequest(string DataJson);
public record SubmitRequest(string DataJson);
public record ForwardRequest(Guid ToBusinessUnitId, string? Note, string? AssignedToUserId, string? AssignedToUserName);
public record CompleteRequest(string? Note);
