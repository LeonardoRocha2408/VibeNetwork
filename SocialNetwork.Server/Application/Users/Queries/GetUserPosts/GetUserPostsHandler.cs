using MediatR;
using Microsoft.EntityFrameworkCore;
using Neo4j.Driver;
using SocialNetwork.Server.Application.Users.Queries.GetUserPostsQuery;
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
                                           MATCH (u:User {id: $userId})
                                           MATCH (o:User {id: $ownerId})
                                           MATCH (u)-[:LIKED]->(p:Post)<-[:CREATED]-(o)
                                           RETURN p.id AS PostId
                                           """, 
                                            new 
                                            {
                                                userId = request.UserId.ToString(),
                                                ownerId = request.UserTargetId.ToString()
                                            });
            var postIds = await result.ToListAsync(record => 
                record["PostId"].As<string>());
            return postIds;
        });

        var posts = await db.Posts
            .Where(p => p.AuthorId == request.UserTargetId)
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
                LikesCount = p.LikesCount
            })
            .ToListAsync(ct);

        foreach (var post in posts)
        {
            post.AlreadyLiked = counts.Contains(post.Id.ToString());
        }
        return posts;
    }
}