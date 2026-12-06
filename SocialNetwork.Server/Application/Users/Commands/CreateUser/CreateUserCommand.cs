using MediatR;

namespace SocialNetwork.Server.Application.Users.Commands.CreateUser
{
    public record CreateUserCommand(
        string Email,
        string Username,
        string Password
        ) : IRequest<Guid>;
}
