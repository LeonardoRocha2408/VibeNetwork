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

namespace SocialNetwork.Server.Application.Feed.Commands.CreatePost;

public sealed class CreatePostHandler(
    AppDbContext db,
    IDriver neoDatabase,
    IAmazonSQS sqs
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
        await session.ExecuteWriteAsync(async tx =>
        {
            var result = await tx.RunAsync(
                """
                MATCH (u:User {id: $userId})
                CREATE (p:Post {id: $postId})
                CREATE (u)-[r:CREATED]->(p)
                """,
                new
                {
                    userId = request.UserId.ToString(),
                    postId = newPost.Id.ToString()
                }
            );
            await result.ConsumeAsync();
        });
        
        var json = JsonSerializer.Serialize(new
        {
            post_id = newPost.Id
        });
        
        await sqs.SendMessageAsync(new SendMessageRequest
        {
            QueueUrl = _queueUrl,
            MessageBody = json
        }, ct);


        return new PostDto
        {
            Id = newPost.Id,
            AuthorId = user.Id,
            CreatedAt = DateTimeOffset.UtcNow,
            UserDisplayName = user.DisplayName,
            Content = newPost.Content,
            CommentsCount = 0,
            LikesCount = 0,
        };
    }
}