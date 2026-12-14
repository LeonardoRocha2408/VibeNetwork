using FluentValidation;

namespace SocialNetwork.Server.Application.Users.Queries.GetUserPostsQuery;
public sealed class GetUserPostsQueryValidator : AbstractValidator<GetUserPostsQuery>
{
    public GetUserPostsQueryValidator()
    {
        RuleFor(x => x.UserId)
            .NotEmpty()
            .WithMessage("User ID cannot be empty");
        
        RuleFor(x => x.UserTargetId)
            .NotEmpty()
            .WithMessage("User target ID cannot be empty");

        RuleFor(x => x.Page)
            .NotEmpty()
            .WithMessage("Page cannot be empty");

        RuleFor(x => x.PageSize)
            .NotEmpty()
            .WithMessage("Page size cannot be empty");
    }
}