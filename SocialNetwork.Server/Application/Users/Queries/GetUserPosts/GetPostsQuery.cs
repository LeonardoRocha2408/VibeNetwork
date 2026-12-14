using MediatR;
using SocialNetwork.Server.DTOs;

namespace SocialNetwork.Server.Application.Users.Queries.GetUserPostsQuery;

public sealed record GetUserPostsQuery(
    Guid UserId,
    Guid UserTargetId,
    int Page,
    int PageSize = 20
) : IRequest<IReadOnlyList<PostDto>>;