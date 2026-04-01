using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using RequestForms.Application.Common.Interfaces;

namespace RequestForms.Application.FormTemplates.Commands;

public record UpdateFormTemplateCommand(
    Guid Id,
    string Name,
    string? Description,
    string SchemaJson,
    string? DefaultRoutingJson,
    bool IsActive
) : IRequest;

public class UpdateFormTemplateCommandValidator : AbstractValidator<UpdateFormTemplateCommand>
{
    public UpdateFormTemplateCommandValidator()
    {
        RuleFor(x => x.Id).NotEmpty();
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.SchemaJson).NotEmpty();
    }
}

public class UpdateFormTemplateCommandHandler : IRequestHandler<UpdateFormTemplateCommand>
{
    private readonly IApplicationDbContext _context;

    public UpdateFormTemplateCommandHandler(IApplicationDbContext context)
        => _context = context;

    public async Task Handle(UpdateFormTemplateCommand request, CancellationToken cancellationToken)
    {
        var template = await _context.FormTemplates
            .FirstOrDefaultAsync(t => t.Id == request.Id, cancellationToken)
            ?? throw new KeyNotFoundException($"FormTemplate {request.Id} not found.");

        // Bump version when schema changes
        if (template.SchemaJson != request.SchemaJson)
            template.Version++;

        template.Name = request.Name;
        template.Description = request.Description;
        template.SchemaJson = request.SchemaJson;
        template.DefaultRoutingJson = request.DefaultRoutingJson;
        template.IsActive = request.IsActive;

        await _context.SaveChangesAsync(cancellationToken);
    }
}
