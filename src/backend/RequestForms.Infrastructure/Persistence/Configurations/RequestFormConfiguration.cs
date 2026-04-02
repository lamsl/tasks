using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RequestForms.Domain.Entities;

namespace RequestForms.Infrastructure.Persistence.Configurations;

public class RequestFormConfiguration : IEntityTypeConfiguration<RequestForm>
{
    public void Configure(EntityTypeBuilder<RequestForm> builder)
    {
        builder.HasKey(f => f.Id);
        builder.Property(f => f.Title).HasMaxLength(300).IsRequired();
        builder.Property(f => f.Description).HasMaxLength(2000);
        builder.Property(f => f.DataJson).HasColumnType("nvarchar(max)").IsRequired();
        builder.Property(f => f.RoutingHistoryJson).HasColumnType("nvarchar(max)");
        builder.Property(f => f.CompletionNote).HasMaxLength(2000);
        builder.Property(f => f.CreatedBy).HasMaxLength(100);
        builder.Property(f => f.CreatedByName).HasMaxLength(200);
        builder.Property(f => f.LastModifiedBy).HasMaxLength(100);
        builder.Property(f => f.LastModifiedByName).HasMaxLength(200);

        builder.HasOne(f => f.FormTemplate)
            .WithMany(t => t.RequestForms)
            .HasForeignKey(f => f.FormTemplateId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(f => f.CurrentBusinessUnit)
            .WithMany()
            .HasForeignKey(f => f.CurrentBusinessUnitId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(f => f.Status);
        builder.HasIndex(f => f.CurrentBusinessUnitId);
        builder.HasIndex(f => f.CreatedAt);
    }
}
