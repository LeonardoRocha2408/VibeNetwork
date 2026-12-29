using MediatR;
using Microsoft.EntityFrameworkCore;
using Neo4j.Driver;
using SocialNetwork.Server.Constants;
using SocialNetwork.Server.DTOs;
using SocialNetwork.Server.Infrastructure.Persistence;
using SocialNetwork.Server.Scaffolds;

namespace SocialNetwork.Server.Application.Feed.Commands.CommentPost;

public sealed class CommentPostHandler(
    AppDbContext db, 
    IDriver neoDatabase) : IRequestHandler<CommentPostCommad, PostDto>
{
    public async Task<PostDto> Handle(CommentPostCommad request, CancellationToken cancellationToken)
    {
        var displayName = await db.Users
            .Where(u => u.Id == request.UserId)
            .Select(u => u.DisplayName)
            .SingleAsync(cancellationToken);

        var comment = new PostScaffold
        {
            Id = Guid.CreateVersion7(),
            AuthorId = request.UserId,
            Content = request.Text,
            PostType = PostType.Comment,
            LikesCount = 0,
            CommentsCount = 0,
            CreatedAt = DateTimeOffset.UtcNow,
            UpdatedAt = null,
            DeletedAt = null
        };
        
        await db.AddAsync(comment, cancellationToken);
        await db.SaveChangesAsync(cancellationToken);
        
        var session = neoDatabase.AsyncSession();
        await session.ExecuteWriteAsync(async tx =>
        {
            await tx.RunAsync("""
                              MATCH (u:User {id: $userId})
                              MATCH (p:Post {id: $postId})
                              CREATE (u)-[:WROTE]->(c:Comment {id: $commentId})-[:ON_POST]->(p)
                              """, 
                new {userId = request.UserId.ToString(), 
                    postId = request.PostId.ToString(), 
                    commentId = comment.Id.ToString()});
        });
        return new PostDto
        {
            Id = comment.Id,
            AuthorId = comment.AuthorId,
            Content = comment.Content,
            UserDisplayName = displayName,
            PostType = comment.PostType,
            LikesCount = comment.LikesCount,
            CommentsCount = comment.CommentsCount,
            CreatedAt = comment.CreatedAt,
        };
    }
}