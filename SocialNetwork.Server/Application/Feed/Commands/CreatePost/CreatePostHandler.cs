using System.Text.Json;
using Amazon.SQS;
using Amazon.SQS.Model;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Neo4j.Driver;
using SocialNetwork.Server.Constants;
using SocialNetwork.Server.DTOs;
using SocialNetwork.Server.Infrastructure.Common.Exceptions;
using SocialNetwork.Server.Infrastructure.Persistence;
using SocialNetwork.Server.Scaffolds;
using SocialNetwork.Server.Services;

namespace SocialNetwork.Server.Application.Feed.Commands.CreatePost;

public sealed class CreatePostHandler(
    AppDbContext db,
    IDriver neoDatabase,
    RedisServices redis
    ) : IRequestHandler<CreatePostCommand, PostDto>
{
    private readonly string _queueUrl = Environment.GetEnvironmentVariable("QUEUE_URL")
        ?? throw new CredentialsNullException(Errors.InvalidCredentials, "Credentials cannot be empty.");
    
    public async Task<PostDto> Handle(CreatePostCommand request, CancellationToken ct)
    {
        var user = await db.Users.FirstOrDefaultAsync(u => u.Id == request.UserId);
        if (user is null) throw new NotFoundException(Errors.UserNotFound, "User not found");

        var newPost = new PostScaffold
        {
            AuthorId = request.UserId,
            Content = request.Content,
            Visibility = request.Visibility,
            PostType = PostType.Post,
            CreatedAt = DateTimeOffset.UtcNow,
        };
        await db.Posts.AddAsync(newPost, ct);
        await db.SaveChangesAsync(ct);

        await using var session = neoDatabase.AsyncSession();
        var cursor = await session.ExecuteWriteAsync(async tx =>
        {
            var result = await tx.RunAsync(
                """
                MATCH (u:User {id: $userId})
                CREATE (p:Post {id: $postId})
                CREATE (u)-[r:CREATED]->(p)
                OPTIONAL MATCH (followers:User)-[:FOLLOWS]->(u)
                RETURN count(DISTINCT followers) AS followersCount
                """,
                new
                {
                    userId = request.UserId.ToString(),
                    postId = newPost.Id.ToString()
                }
            );

            var record = await result.SingleOrDefaultAsync(ct);
            if (record is null) return 0L;

            return record["followersCount"].As<long>();
        });
        
        var post = new PostDto
        {
            Id = newPost.Id,
            AuthorId = user.Id,
            CreatedAt = DateTimeOffset.UtcNow,
            UserDisplayName = user.DisplayName,
            Content = newPost.Content,
            CommentsCount = 0,
            LikesCount = 0,
        };

        if (cursor > 50000 && request.Visibility == 0)
        {
            var database = redis.GetDatabase();
            var userKey = $"popular-user:{request.UserId}:posts";
            var limit = DateTimeOffset.UtcNow
                .Subtract(TimeSpan.FromHours(20))
                .ToUnixTimeMilliseconds();


            await database.SortedSetAddAsync(
                userKey,
                newPost.Id.ToString(),
                DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()
            );

            await database.SortedSetRemoveRangeByScoreAsync(
                userKey,
                double.NegativeInfinity,
                limit
            );

            await database.StringSetAsync(
                $"popular-posts:{newPost.Id.ToString()}",
                JsonSerializer.Serialize(post),
                TimeSpan.FromHours(20)
            );
        }

        return post;
    }
}
