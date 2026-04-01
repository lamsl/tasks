using Microsoft.EntityFrameworkCore;
using RequestForms.Domain.Entities;

namespace RequestForms.Application.Common.Interfaces;

public interface IApplicationDbContext
{
    DbSet<BusinessUnit> BusinessUnits { get; }
    DbSet<UserBusinessUnit> UserBusinessUnits { get; }
    DbSet<FormTemplate> FormTemplates { get; }
    DbSet<RequestForm> RequestForms { get; }
    DbSet<RequestTask> RequestTasks { get; }
    DbSet<FormRouting> FormRoutings { get; }
    DbSet<AuditLog> AuditLogs { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
