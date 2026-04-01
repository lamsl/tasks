using MediatR;
using Microsoft.EntityFrameworkCore;
using RequestForms.Application.Common.Interfaces;
using RequestForms.Domain.Enums;

namespace RequestForms.Application.RequestForms.Commands;

public record SubmitRequestFormCommand(Guid Id, string DataJson) : IRequest;

public class SubmitRequestFormCommandHandler : IRequestHandler<SubmitRequestFormCommand>
{
    private readonly IApplicationDbContext _context;

    public SubmitRequestFormCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task Handle(SubmitRequestFormCommand request, CancellationToken cancellationToken)
    {
        var form = await _context.RequestForms
            .FirstOrDefaultAsync(f => f.Id == request.Id, cancellationToken)
            ?? throw new KeyNotFoundException($"RequestForm {request.Id} not found.");

        if (form.Status != FormStatus.Draft)
            throw new InvalidOperationException("Only Draft forms can be submitted.");

        form.DataJson = request.DataJson;
        form.Status = FormStatus.Submitted;

        // Transition current BU task to InProgress
        var task = await _context.RequestTasks
            .Where(t => t.RequestFormId == request.Id && t.Status == RequestTaskStatus.Pending)
            .OrderBy(t => t.CreatedAt)
            .FirstOrDefaultAsync(cancellationToken);

        if (task is not null)
            task.Status = RequestTaskStatus.InProgress;

        await _context.SaveChangesAsync(cancellationToken);
    }
}
