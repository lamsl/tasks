using MediatR;
using Microsoft.EntityFrameworkCore;
using RequestForms.Application.Common.Interfaces;
using RequestForms.Domain.Enums;

namespace RequestForms.Application.RequestForms.Commands;

/// <summary>Update the form field data while in Draft or InProgress state.</summary>
public record UpdateRequestFormDataCommand(Guid Id, string DataJson) : IRequest;

public class UpdateRequestFormDataCommandHandler : IRequestHandler<UpdateRequestFormDataCommand>
{
    private readonly IApplicationDbContext _context;

    public UpdateRequestFormDataCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task Handle(UpdateRequestFormDataCommand request, CancellationToken cancellationToken)
    {
        var form = await _context.RequestForms
            .FirstOrDefaultAsync(f => f.Id == request.Id, cancellationToken)
            ?? throw new KeyNotFoundException($"RequestForm {request.Id} not found.");

        if (form.Status is FormStatus.Completed or FormStatus.Rejected)
            throw new InvalidOperationException("Cannot edit a finalised form.");

        form.DataJson = request.DataJson;
        await _context.SaveChangesAsync(cancellationToken);
    }
}
