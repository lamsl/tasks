using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RequestForms.Domain.Entities;

namespace RequestForms.Infrastructure.Persistence.Configurations;

public class FormTemplateConfiguration : IEntityTypeConfiguration<FormTemplate>
{
    public void Configure(EntityTypeBuilder<FormTemplate> builder)
    {
        builder.HasKey(t => t.Id);
        builder.Property(t => t.Name).HasMaxLength(200).IsRequired();
        builder.Property(t => t.Description).HasMaxLength(1000);
        builder.Property(t => t.SchemaJson).HasColumnType("nvarchar(max)").IsRequired();
        builder.Property(t => t.DefaultRoutingJson).HasColumnType("nvarchar(max)");
        builder.Property(t => t.CreatedBy).HasMaxLength(100);
        builder.Property(t => t.CreatedByName).HasMaxLength(200);
        builder.Property(t => t.LastModifiedBy).HasMaxLength(100);
        builder.Property(t => t.LastModifiedByName).HasMaxLength(200);
        builder.HasIndex(t => t.Name);
        builder.HasIndex(t => t.IsPublished);
    }
}
