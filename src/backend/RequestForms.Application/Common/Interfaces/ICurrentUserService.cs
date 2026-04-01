namespace RequestForms.Application.Common.Interfaces;

public interface ICurrentUserService
{
    string UserId { get; }
    string UserName { get; }
    string UserEmail { get; }
    string? IpAddress { get; }
    string? UserAgent { get; }
    IReadOnlyList<Guid> BusinessUnitIds { get; }
    bool IsAuthenticated { get; }
}
