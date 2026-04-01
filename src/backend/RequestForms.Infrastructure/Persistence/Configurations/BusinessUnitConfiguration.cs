using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RequestForms.Domain.Entities;

namespace RequestForms.Infrastructure.Persistence.Configurations;

public class BusinessUnitConfiguration : IEntityTypeConfiguration<BusinessUnit>
{
    public void Configure(EntityTypeBuilder<BusinessUnit> builder)
    {
        builder.HasKey(b => b.Id);
        builder.Property(b => b.Code).HasMaxLength(50).IsRequired();
        builder.Property(b => b.Name).HasMaxLength(200).IsRequired();
        builder.Property(b => b.Description).HasMaxLength(500);
        builder.Property(b => b.CreatedBy).HasMaxLength(100);
        builder.Property(b => b.CreatedByName).HasMaxLength(200);
        builder.Property(b => b.LastModifiedBy).HasMaxLength(100);
        builder.Property(b => b.LastModifiedByName).HasMaxLength(200);

        builder.HasOne(b => b.Parent)
            .WithMany(b => b.Children)
            .HasForeignKey(b => b.ParentId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(b => b.Code).IsUnique();
    }
}

public class UserBusinessUnitConfiguration : IEntityTypeConfiguration<UserBusinessUnit>
{
    public void Configure(EntityTypeBuilder<UserBusinessUnit> builder)
    {
        builder.HasKey(u => u.Id);
        builder.Property(u => u.UserId).HasMaxLength(100).IsRequired();
        builder.Property(u => u.UserName).HasMaxLength(200).IsRequired();

        builder.HasOne(u => u.BusinessUnit)
            .WithMany(b => b.UserBusinessUnits)
            .HasForeignKey(u => u.BusinessUnitId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasIndex(u => new { u.UserId, u.BusinessUnitId }).IsUnique();
    }
}
