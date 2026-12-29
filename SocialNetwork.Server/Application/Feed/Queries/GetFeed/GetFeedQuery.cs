using MediatR;
using SocialNetwork.Server.DTOs;

public sealed record GetFeedQuery(
    Guid UserId,
    int Page,
    int PageSize = 20
) : IRequest<IEnumerable<PostDto>>;