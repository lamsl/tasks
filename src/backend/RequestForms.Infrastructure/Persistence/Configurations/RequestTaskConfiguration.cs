using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RequestForms.Domain.Entities;

namespace RequestForms.Infrastructure.Persistence.Configurations;

public class RequestTaskConfiguration : IEntityTypeConfiguration<RequestTask>
{
    public void Configure(EntityTypeBuilder<RequestTask> builder)
    {
        builder.HasKey(t => t.Id);
        builder.Property(t => t.Title).HasMaxLength(300).IsRequired();
        builder.Property(t => t.Description).HasMaxLength(2000);
        builder.Property(t => t.AssignedToUserId).HasMaxLength(100);
        builder.Property(t => t.AssignedToUserName).HasMaxLength(200);
        builder.Property(t => t.CompletionNote).HasMaxLength(2000);
        builder.Property(t => t.CompletedBy).HasMaxLength(100);
        builder.Property(t => t.CompletedByName).HasMaxLength(200);
        builder.Property(t => t.CreatedBy).HasMaxLength(100);
        builder.Property(t => t.CreatedByName).HasMaxLength(200);
        builder.Property(t => t.LastModifiedBy).HasMaxLength(100);
        builder.Property(t => t.LastModifiedByName).HasMaxLength(200);

        builder.HasOne(t => t.RequestForm)
            .WithMany(f => f.Tasks)
            .HasForeignKey(t => t.RequestFormId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(t => t.AssignedToBusinessUnit)
            .WithMany()
            .HasForeignKey(t => t.AssignedToBusinessUnitId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(t => t.Status);
        builder.HasIndex(t => t.AssignedToUserId);
        builder.HasIndex(t => t.AssignedToBusinessUnitId);
        builder.HasIndex(t => t.RequestFormId);
    }
}
