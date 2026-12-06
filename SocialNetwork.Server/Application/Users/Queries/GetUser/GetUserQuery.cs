using MediatR;
using SocialNetwork.Server.DTOs;

namespace SocialNetwork.Server.Application.Users.Queries.GetUser;

public sealed record GetUserQuery(
    Guid UserId,
    Guid OwnerProfile
) : IRequest<ProfileDto>;