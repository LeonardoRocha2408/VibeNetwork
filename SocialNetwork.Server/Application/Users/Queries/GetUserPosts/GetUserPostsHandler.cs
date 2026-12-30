using MediatR;
using Microsoft.EntityFrameworkCore;
using Neo4j.Driver;
using SocialNetwork.Server.Application.Users.Queries.GetUserPostsQuery;
using SocialNetwork.Server.Constants;
using SocialNetwork.Server.DTOs;
using SocialNetwork.Server.Infrastructure.Persistence;

public sealed class GetUserPostsHandler(
    AppDbContext db,
    IDriver neoDatabase) : IRequestHandler<GetUserPostsQuery, IReadOnlyList<PostDto>>
{
    public async Task<IReadOnlyList<PostDto>> Handle(GetUserPostsQuery request, CancellationToken ct)
    {
        var session = neoDatabase.AsyncSession();
        var counts = await session.ExecuteReadAsync(async tx =>
        {
            var result = await tx.RunAsync("""
                                           MATCH (owner:User {id: $ownerId})-[:CREATED]->(post:Post)

                                           OPTIONAL MATCH (liker:User)-[:LIKED]->(post)
                                           WITH post, count(DISTINCT liker) AS likes

                                           OPTIONAL MATCH (viewer:User {id: $userId})-[:LIKED]->(post)

                                           RETURN 
                                                post.id AS postId,
                                                likes,
                                                viewer IS NOT NULL AS alreadyLiked
                                           """, 
                                            new 
                                            {
                                                userId = request.UserId.ToString(),
                                                ownerId = request.UserTargetId.ToString()
                                            });
            return await result.ToListAsync(record => new
            {
                PostIds = Guid.Parse(record["postId"].As<string>()),
                Likes = (int)record["likes"].As<long>(),
                AlreadyLiked = record["alreadyLiked"].As<bool>()
            });
        });
        
        var likesByPosts = counts.ToDictionary(post => post.PostIds);

        var posts = await db.Posts
            .Where(p => p.AuthorId == request.UserTargetId)
            .Where(p => p.PostType != PostType.Comment)
            .OrderByDescending(p => p.CreatedAt)
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(p => new PostDto
            {
                Id = p.Id,
                AuthorId = p.AuthorId,
                UserDisplayName = p.Author.DisplayName,
                CreatedAt = p.CreatedAt,
                Content = p.Content,
            })
            .ToListAsync(ct);

        foreach(var post in posts)
        {
            if (likesByPosts.TryGetValue(post.Id, out var data))
            {
                post.LikesCount = data.Likes;
                post.AlreadyLiked = data.AlreadyLiked;
            }
        }

        return posts;
    }
}