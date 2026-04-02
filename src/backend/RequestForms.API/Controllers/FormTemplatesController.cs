using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RequestForms.Application.FormTemplates.Commands;
using RequestForms.Application.FormTemplates.Queries;

namespace RequestForms.API.Controllers;

[ApiController]
[Route("api/form-templates")]
[Authorize]
public class FormTemplatesController : ControllerBase
{
    private readonly ISender _sender;
    public FormTemplatesController(ISender sender) => _sender = sender;

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? search = null,
        [FromQuery] bool activeOnly = true,
        CancellationToken ct = default)
    {
        var result = await _sender.Send(new GetFormTemplatesQuery(page, pageSize, search, activeOnly), ct);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await _sender.Send(new GetFormTemplateByIdQuery(id), ct);
        return Ok(result);
    }

    [HttpPost]
    [Authorize(Roles = "Admin,FormDesigner")]
    public async Task<IActionResult> Create([FromBody] CreateFormTemplateCommand command, CancellationToken ct)
    {
        var id = await _sender.Send(command, ct);
        return CreatedAtAction(nameof(GetById), new { id }, new { id });
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin,FormDesigner")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateFormTemplateCommand command, CancellationToken ct)
    {
        if (id != command.Id) return BadRequest("Route id does not match body id.");
        await _sender.Send(command, ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/publish")]
    [Authorize(Roles = "Admin,FormDesigner")]
    public async Task<IActionResult> Publish(Guid id, CancellationToken ct)
    {
        await _sender.Send(new PublishFormTemplateCommand(id), ct);
        return NoContent();
    }
}
