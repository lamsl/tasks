using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using RequestForms.Application.Common.Interfaces;
using RequestForms.Domain.Entities;
using RequestForms.Domain.Enums;

namespace RequestForms.Application.RequestForms.Commands;

public record CreateRequestFormCommand(
    string Title,
    string? Description,
    Guid FormTemplateId,
    Guid InitialBusinessUnitId,
    string DataJson
) : IRequest<Guid>;

public class CreateRequestFormCommandValidator : AbstractValidator<CreateRequestFormCommand>
{
    public CreateRequestFormCommandValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(300);
        RuleFor(x => x.FormTemplateId).NotEmpty();
        RuleFor(x => x.InitialBusinessUnitId).NotEmpty();
        RuleFor(x => x.DataJson).NotEmpty();
    }
}

public class CreateRequestFormCommandHandler : IRequestHandler<CreateRequestFormCommand, Guid>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _user;

    public CreateRequestFormCommandHandler(IApplicationDbContext context, ICurrentUserService user)
    {
        _context = context;
        _user = user;
    }

    public async Task<Guid> Handle(CreateRequestFormCommand request, CancellationToken cancellationToken)
    {
        var template = await _context.FormTemplates
            .AsNoTracking()
            .FirstOrDefaultAsync(t => t.Id == request.FormTemplateId && t.IsActive && t.IsPublished, cancellationToken)
            ?? throw new InvalidOperationException("Form template not found or not published.");

        var form = new RequestForm
        {
            Title = request.Title,
            Description = request.Description,
            FormTemplateId = request.FormTemplateId,
            FormTemplateVersion = template.Version,
            Status = FormStatus.Draft,
            DataJson = request.DataJson,
            CurrentBusinessUnitId = request.InitialBusinessUnitId,
            RoutingHistoryJson = $"[\"{request.InitialBusinessUnitId}\"]"
        };

        // Create the first task for the initial BU
        var task = new RequestTask
        {
            RequestForm = form,
            Title = $"Handle: {request.Title}",
            Description = request.Description,
            AssignedToBusinessUnitId = request.InitialBusinessUnitId,
            Status = RequestTaskStatus.Pending
        };

        _context.RequestForms.Add(form);
        _context.RequestTasks.Add(task);
        await _context.SaveChangesAsync(cancellationToken);
        return form.Id;
    }
}
