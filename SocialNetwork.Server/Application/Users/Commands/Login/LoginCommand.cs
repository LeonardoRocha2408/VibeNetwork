using MediatR;
using SocialNetwork.Server.DTOs;

namespace SocialNetwork.Server.Application.Users.Commands.Login;
public sealed record LoginCommand(
    string Email,
    string Password
) : IRequest<AuthResponseDto>;