using MediatR;
using Microsoft.Extensions.Logging;
using RequestForms.Application.Common.Interfaces;

namespace RequestForms.Application.Common.Behaviours;

/// <summary>
/// Automatically logs every command (writes) to the audit trail.
/// Queries are intentionally excluded — they produce no state change.
/// </summary>
public class AuditBehaviour<TRequest, TResponse> : IPipelineBehavior<TRequest, TResponse>
    where TRequest : notnull
{
    private readonly ICurrentUserService _currentUser;
    private readonly IAuditService _auditService;
    private readonly ILogger<AuditBehaviour<TRequest, TResponse>> _logger;

    public AuditBehaviour(
        ICurrentUserService currentUser,
        IAuditService auditService,
        ILogger<AuditBehaviour<TRequest, TResponse>> logger)
    {
        _currentUser = currentUser;
        _auditService = auditService;
        _logger = logger;
    }

    public async Task<TResponse> Handle(
        TRequest request, RequestHandlerDelegate<TResponse> next, CancellationToken cancellationToken)
    {
        var requestName = typeof(TRequest).Name;
        bool isCommand = requestName.EndsWith("Command", StringComparison.Ordinal);
        if (!isCommand) return await next();

        string entityId = ExtractEntityId(request);
        bool success = true;
        string? errorMessage = null;
        TResponse response = default!;

        try
        {
            response = await next();
        }
        catch (Exception ex)
        {
            success = false;
            errorMessage = ex.Message;
            throw;
        }
        finally
        {
            await _auditService.LogAsync(
                action: requestName,
                entityType: DeriveEntityType(requestName),
                entityId: entityId,
                newValues: request,
                success: success,
                errorMessage: errorMessage,
                cancellationToken: cancellationToken);
        }

        return response;
    }

    private static string ExtractEntityId(TRequest request)
    {
        var prop = request.GetType().GetProperty("Id")
            ?? request.GetType().GetProperty("RequestFormId")
            ?? request.GetType().GetProperty("FormTemplateId");
        return prop?.GetValue(request)?.ToString() ?? string.Empty;
    }

    private static string DeriveEntityType(string requestName) =>
        requestName
            .Replace("CreateCommand", string.Empty)
            .Replace("UpdateCommand", string.Empty)
            .Replace("DeleteCommand", string.Empty)
            .Replace("Command", string.Empty);
}
