using MediatR;
using Microsoft.EntityFrameworkCore;
using RequestForms.Application.Common.Interfaces;
using RequestForms.Domain.Enums;

namespace RequestForms.Application.RequestForms.Commands;

public record CompleteRequestFormCommand(Guid Id, string? Note, bool Reject = false) : IRequest;

public class CompleteRequestFormCommandHandler : IRequestHandler<CompleteRequestFormCommand>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _user;

    public CompleteRequestFormCommandHandler(IApplicationDbContext context, ICurrentUserService user)
    {
        _context = context;
        _user = user;
    }

    public async Task Handle(CompleteRequestFormCommand request, CancellationToken cancellationToken)
    {
        var form = await _context.RequestForms
            .Include(f => f.Tasks)
            .FirstOrDefaultAsync(f => f.Id == request.Id, cancellationToken)
            ?? throw new KeyNotFoundException($"RequestForm {request.Id} not found.");

        if (form.Status is FormStatus.Completed or FormStatus.Rejected)
            throw new InvalidOperationException("Form is already finalised.");

        form.Status = request.Reject ? FormStatus.Rejected : FormStatus.Completed;
        form.CompletionNote = request.Note;
        form.CompletedAt = DateTimeOffset.UtcNow;

        var finalTaskStatus = request.Reject ? RequestTaskStatus.Rejected : RequestTaskStatus.Completed;
        var now = DateTimeOffset.UtcNow;

        foreach (var task in form.Tasks.Where(t =>
            t.Status == RequestTaskStatus.Pending || t.Status == RequestTaskStatus.InProgress))
        {
            task.Status = finalTaskStatus;
            task.CompletedAt = now;
            task.CompletedBy = _user.UserId;
            task.CompletedByName = _user.UserName;
            task.CompletionNote = request.Note;
        }

        await _context.SaveChangesAsync(cancellationToken);
    }
}
