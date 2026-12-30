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
using Superpower.Model;

namespace SocialNetwork.Server.Application.Feed.Queries.GetFeed;

public sealed class GetFeedQueryHandler(
    AppDbContext db,
    IDriver neoDatabase,
    RedisServices redis) : IRequestHandler<GetFeedQuery, PostDto[]>
{
    public async Task<PostDto[]> Handle(GetFeedQuery request, CancellationToken ct)
    {
        using var session = neoDatabase.AsyncSession();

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

        var normalPosts = Array.Empty<PostDto>();
        var feed = Array.Empty<PostDto>();

        if (cursor.PopularIds.Length == 0)
        {
            if (cursor.FollowedUsers.Length == 0) 
            {
                normalPosts = await db.Posts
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
                        AlreadyLiked = cursor.LikedPosts.Contains(p.Id),
                        PostType = p.PostType,
                    })
                    .ToArrayAsync();
            }
            else
            {
                normalPosts = await db.Posts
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
                    })
                    .ToArrayAsync(ct);
            }
        }
    
        if (cursor.PopularIds.Length > 0)
        {
            var database = redis.GetDatabase();
            var popularUserKeys = cursor.PopularIds
                .Select(userId => (RedisKey)$"popular-user:{userId}:posts")
                .ToArray();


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
                .Select(post => post!)
                .ToArray();

            feed = posts.Concat(normalPosts)
                .Where(post => post is not null)
                .GroupBy(post => post?.Id)
                .Select(post => post.First())
                .ToArray();
        }
        var postsIds = (feed.Length == 0 ? normalPosts : feed).Select(p => p?.Id.ToString()).ToArray();

        var postData = await session.ExecuteReadAsync(async tx =>
        {
            var result = await tx.RunAsync("""
            UNWIND $postIds AS postId
            MATCH (post:Post {id: postId})
            CALL {
                WITH post
                OPTIONAL MATCH (u:User)-[:LIKED]->(post)
                RETURN count(DISTINCT u) as likesCount
            }

            CALL {
                WITH post
                OPTIONAL MATCH (c:Comment)-[:ON_POST]->(post)
                RETURN count(DISTINCT c) AS commentsCount
            }
            RETURN post.id AS postId, likesCount, commentsCount
            """, 
            new { postIds = postsIds });

            return await result.ToListAsync(record => new
            {
                PostId = Guid.Parse(record["postId"].As<string>()),
                LikesCount = (int)record["likesCount"].As<long>(),
                CommentsCount = (int)record["commentsCount"].As<long>()
            });
        });

        var likesByPost = postData.ToDictionary(post => post.PostId);
        foreach (var post in feed.Length == 0 ? normalPosts : feed)
        {
            if (likesByPost.TryGetValue(post.Id, out var data))
            {
                post.LikesCount = data.LikesCount;
                post.CommentsCount = data.CommentsCount;
            }
        }
        return feed.Length == 0 ? normalPosts : feed;
    }
}
