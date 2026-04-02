using System.Text.Json;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using RequestForms.Application.Common.Interfaces;
using RequestForms.Domain.Entities;
using RequestForms.Domain.Enums;

namespace RequestForms.Application.RequestForms.Commands;

public record ForwardRequestFormCommand(
    Guid Id,
    Guid ToBusinessUnitId,
    string? Note,
    string? AssignedToUserId,
    string? AssignedToUserName
) : IRequest;

public class ForwardRequestFormCommandValidator : AbstractValidator<ForwardRequestFormCommand>
{
    public ForwardRequestFormCommandValidator()
    {
        RuleFor(x => x.Id).NotEmpty();
        RuleFor(x => x.ToBusinessUnitId).NotEmpty();
    }
}

public class ForwardRequestFormCommandHandler : IRequestHandler<ForwardRequestFormCommand>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _user;

    public ForwardRequestFormCommandHandler(IApplicationDbContext context, ICurrentUserService user)
    {
        _context = context;
        _user = user;
    }

    public async Task Handle(ForwardRequestFormCommand request, CancellationToken cancellationToken)
    {
        var form = await _context.RequestForms
            .FirstOrDefaultAsync(f => f.Id == request.Id, cancellationToken)
            ?? throw new KeyNotFoundException($"RequestForm {request.Id} not found.");

        if (form.Status is FormStatus.Completed or FormStatus.Rejected)
            throw new InvalidOperationException("Cannot forward a completed or rejected form.");

        var targetBu = await _context.BusinessUnits
            .AsNoTracking()
            .FirstOrDefaultAsync(b => b.Id == request.ToBusinessUnitId && b.IsActive, cancellationToken)
            ?? throw new KeyNotFoundException($"BusinessUnit {request.ToBusinessUnitId} not found.");

        // Mark all open tasks on current BU as Forwarded
        var openTasks = await _context.RequestTasks
            .Where(t => t.RequestFormId == request.Id
                && t.AssignedToBusinessUnitId == form.CurrentBusinessUnitId
                && (t.Status == RequestTaskStatus.Pending || t.Status == RequestTaskStatus.InProgress))
            .ToListAsync(cancellationToken);

        foreach (var t in openTasks)
            t.Status = RequestTaskStatus.Forwarded;

        // Record the routing hop
        var routing = new FormRouting
        {
            RequestFormId = form.Id,
            FromBusinessUnitId = form.CurrentBusinessUnitId,
            ToBusinessUnitId = request.ToBusinessUnitId,
            ForwardedByUserId = _user.UserId,
            ForwardedByUserName = _user.UserName,
            ForwardedAt = DateTimeOffset.UtcNow,
            Note = request.Note
        };
        _context.FormRoutings.Add(routing);

        // Update routing history JSON
        var history = JsonSerializer.Deserialize<List<string>>(form.RoutingHistoryJson) ?? new List<string>();
        history.Add(request.ToBusinessUnitId.ToString());
        form.RoutingHistoryJson = JsonSerializer.Serialize(history);

        // Move form to target BU
        form.CurrentBusinessUnitId = request.ToBusinessUnitId;
        form.Status = FormStatus.Forwarded;

        // Create a new task for the receiving BU
        var newTask = new RequestTask
        {
            RequestFormId = form.Id,
            Title = $"Handle: {form.Title}",
            AssignedToBusinessUnitId = request.ToBusinessUnitId,
            AssignedToUserId = request.AssignedToUserId,
            AssignedToUserName = request.AssignedToUserName,
            Status = RequestTaskStatus.Pending
        };
        _context.RequestTasks.Add(newTask);

        await _context.SaveChangesAsync(cancellationToken);
    }
}
