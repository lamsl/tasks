using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RequestForms.Domain.Entities;

namespace RequestForms.Infrastructure.Persistence.Configurations;

public class FormRoutingConfiguration : IEntityTypeConfiguration<FormRouting>
{
    public void Configure(EntityTypeBuilder<FormRouting> builder)
    {
        builder.HasKey(r => r.Id);
        builder.Property(r => r.ForwardedByUserId).HasMaxLength(100).IsRequired();
        builder.Property(r => r.ForwardedByUserName).HasMaxLength(200).IsRequired();
        builder.Property(r => r.Note).HasMaxLength(2000);

        builder.HasOne(r => r.RequestForm)
            .WithMany(f => f.RoutingEntries)
            .HasForeignKey(r => r.RequestFormId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(r => r.FromBusinessUnit)
            .WithMany()
            .HasForeignKey(r => r.FromBusinessUnitId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(r => r.ToBusinessUnit)
            .WithMany()
            .HasForeignKey(r => r.ToBusinessUnitId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(r => r.RequestFormId);
        builder.HasIndex(r => r.ForwardedAt);

        builder.ToTable(tb => tb.HasComment("Immutable routing hop record. Never update or delete."));
    }
}
