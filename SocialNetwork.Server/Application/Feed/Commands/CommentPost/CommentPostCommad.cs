using MediatR;
using SocialNetwork.Server.DTOs;

namespace SocialNetwork.Server.Application.Feed.Commands.CommentPost;

public sealed record CommentPostCommad(
    Guid PostId,
    Guid UserId,
    string Text
) : IRequest<PostDto>;