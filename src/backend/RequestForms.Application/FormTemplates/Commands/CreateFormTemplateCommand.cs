using FluentValidation;
using MediatR;
using RequestForms.Application.Common.Interfaces;
using RequestForms.Domain.Entities;

namespace RequestForms.Application.FormTemplates.Commands;

public record CreateFormTemplateCommand(
    string Name,
    string? Description,
    string SchemaJson,
    string? DefaultRoutingJson
) : IRequest<Guid>;

public class CreateFormTemplateCommandValidator : AbstractValidator<CreateFormTemplateCommand>
{
    public CreateFormTemplateCommandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.SchemaJson).NotEmpty();
    }
}

public class CreateFormTemplateCommandHandler : IRequestHandler<CreateFormTemplateCommand, Guid>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _user;

    public CreateFormTemplateCommandHandler(IApplicationDbContext context, ICurrentUserService user)
    {
        _context = context;
        _user = user;
    }

    public async Task<Guid> Handle(CreateFormTemplateCommand request, CancellationToken cancellationToken)
    {
        var template = new FormTemplate
        {
            Name = request.Name,
            Description = request.Description,
            SchemaJson = request.SchemaJson,
            DefaultRoutingJson = request.DefaultRoutingJson,
            Version = 1,
            IsActive = true,
            IsPublished = false
        };

        _context.FormTemplates.Add(template);
        await _context.SaveChangesAsync(cancellationToken);
        return template.Id;
    }
}
