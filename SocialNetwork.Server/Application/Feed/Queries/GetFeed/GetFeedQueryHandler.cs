using System.Text.Json;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Neo4j.Driver;
using SocialNetwork.Server.Constants;
using SocialNetwork.Server.DTOs;
using SocialNetwork.Server.Infrastructure.Persistence;
using SocialNetwork.Server.Migrations;
using SocialNetwork.Server.Services;
using StackExchange.Redis;

namespace SocialNetwork.Server.Application.Feed.Queries.GetFeed;

public sealed class GetFeedQueryHandler(
    AppDbContext db,
    IDriver neoDatabase,
    RedisServices redis) : IRequestHandler<GetFeedQuery, IEnumerable<PostDto>>
{
    public async Task<IEnumerable<PostDto>> Handle(GetFeedQuery request, CancellationToken ct)
    {
        var session = neoDatabase.AsyncSession();

        // Get all liked posts and followed user
        var cursor = await session.ExecuteReadAsync(async tx =>
        {
            var result = await tx.RunAsync("""
            MATCH (u:User {id: $userId})
            
            CALL {
                WITH u
                OPTIONAL MATCH (u)-[:LIKED]->(likedPosts:Post)
                RETURN collect(DISTINCT likedPosts.id) as likedPosts
            }

            CALL {
                WITH u
                OPTIONAL MATCH (u)-[:FOLLOWS]->(followedUsers:User)
                OPTIONAL MATCH (followers:User)-[:FOLLOWS]->(followedUsers)
                WITH followedUsers, count(DISTINCT followers) AS followersCount
                WHERE followersCount < 50000
                RETURN collect(DISTINCT followedUsers.id) AS followedUsers
            }

            CALL {
                WITH u
                OPTIONAL MATCH (u)-[:FOLLOWS]->(followedUsers:User)
                OPTIONAL MATCH (followers:User)-[:FOLLOWS]->(followedUsers)
                WITH followedUsers, count(DISTINCT followers) AS followersCount
                WHERE followersCount > 50000

                RETURN collect(DISTINCT followedUsers.id) AS popularIds
            }

            RETURN likedPosts, followedUsers, popularIds
            """,
            new { userId = request.UserId.ToString() });
            
            var record = await result.SingleOrDefaultAsync(ct);
            if (record is null) 
                return (
                    LikedPosts: Array.Empty<Guid>(), 
                    FollowedUsers: Array.Empty<Guid>(),
                    PopularIds: Array.Empty<Guid>()
                );

            return (
                LikedPosts: record["likedPosts"]
                    .As<List<string>>()
                    .Select(Guid.Parse)
                    .ToArray(),

                FollowedUsers: record["followedUsers"]
                    .As<List<string>>()
                    .Select(Guid.Parse)
                    .ToArray(),

                PopularIds: record["popularIds"]
                    .As<List<string>>()
                    .Select(Guid.Parse)
                    .ToArray()
            );
        });

        if (cursor.PopularIds.Length == 0 || cursor.FollowedUsers.Length == 0)
        {
            var randomPosts = await db.Posts
                .Where(p => p.PostType != PostType.Comment)
                .Where(p => p.Visibility != PostVisibility.Private)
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
                    PostType = p.PostType,
                    AlreadyLiked = cursor.LikedPosts.Contains(p.Id),
                    CommentsCount = p.CommentsCount,
                    LikesCount = p.LikesCount,
                    PageSize = 20
                })
                .ToArrayAsync();
            return randomPosts;
        }

        var normalPosts = await db.Posts
            .Where(p => cursor.FollowedUsers.Contains(p.AuthorId))
            .Where(p => p.DeletedAt == null)
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(p => new PostDto
            {
                Id = p.Id,
                AuthorId = p.AuthorId,
                UserDisplayName = p.Author.DisplayName,
                CreatedAt = p.CreatedAt,
                Content = p.Content,
                PostType = p.PostType,
                AlreadyLiked = cursor.LikedPosts.Contains(p.Id),
                CommentsCount = p.CommentsCount,
                LikesCount = p.LikesCount,
                PageSize = 20
            })
            .ToArrayAsync(ct);
            
        var database = redis.GetDatabase();
        var popularUserKeys = cursor.PopularIds
            .Select(userId => (RedisKey)$"popular-user:{userId}:posts")
            .ToArray();

        if (popularUserKeys.Length == 0) return normalPosts;

        var entriesByUser = await Task.WhenAll(
            popularUserKeys.Select(key => 
                database.SortedSetRangeByRankWithScoresAsync(
                    key,
                    0,
                    19,
                    Order.Descending
                ))
        );

        var postEntries = entriesByUser
            .SelectMany(entries => entries)
            .OrderByDescending(entrie => entrie.Score)
            .Take(request.PageSize)
            .ToArray();
        
        var postKeys = postEntries
            .Select(entry => (RedisKey)$"popular-posts:{entry.Element}")
            .ToArray();
        
        var values = await database.StringGetAsync(postKeys);

        var posts = values
            .Where(value => value.HasValue)
            .Select(value => JsonSerializer.Deserialize<PostDto>(value.ToString()))
            .Where(post => post is not null)
            .ToArray();

        var feed = posts.Concat(normalPosts)
            .Where(post => post is not null)
            .GroupBy(post => post?.Id)
            .Select(post => post.First());

        return feed;
    }
}
