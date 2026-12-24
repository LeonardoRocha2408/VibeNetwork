using FluentValidation;
using SocialNetwork.Server.DTOs;

namespace SocialNetwork.Server.Application.Feed.Commands.CommentPost;

public class CommentPostCommandValidator : AbstractValidator<CommentPostCommad>
{
    public CommentPostCommandValidator()
    {
        RuleFor(x => x.PostId)
            .NotEmpty()
            .WithMessage("PostId is required");
        
        RuleFor(x => x.UserId)
            .NotEmpty()
            .WithMessage("UserId is required");
        
        RuleFor(x => x.Text)
            .NotNull()
            .WithMessage("Text is required");
    }
}