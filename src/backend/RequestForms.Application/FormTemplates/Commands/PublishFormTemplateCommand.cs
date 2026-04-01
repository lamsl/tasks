using MediatR;
using Microsoft.EntityFrameworkCore;
using RequestForms.Application.Common.Interfaces;

namespace RequestForms.Application.FormTemplates.Commands;

public record PublishFormTemplateCommand(Guid Id) : IRequest;

public class PublishFormTemplateCommandHandler : IRequestHandler<PublishFormTemplateCommand>
{
    private readonly IApplicationDbContext _context;

    public PublishFormTemplateCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task Handle(PublishFormTemplateCommand request, CancellationToken cancellationToken)
    {
        var template = await _context.FormTemplates
            .FirstOrDefaultAsync(t => t.Id == request.Id, cancellationToken)
            ?? throw new KeyNotFoundException($"FormTemplate {request.Id} not found.");

        template.IsPublished = true;
        await _context.SaveChangesAsync(cancellationToken);
    }
}
