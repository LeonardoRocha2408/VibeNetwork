using MediatR;
using Microsoft.EntityFrameworkCore;
using Neo4j.Driver;
using SocialNetwork.Server.DTOs;
using SocialNetwork.Server.Infrastructure.Common.Exceptions;
using SocialNetwork.Server.Infrastructure.Persistence;

namespace SocialNetwork.Server.Application.Users.Queries.GetUser;

public sealed class GetUserHandler(
    IDriver neoDatabase, 
    AppDbContext db) : IRequestHandler<GetUserQuery, ProfileDto>
{
    public async Task<ProfileDto> Handle(GetUserQuery request, CancellationToken ct)
    {
        await using var session = neoDatabase.AsyncSession();
        var counts = await session.ExecuteReadAsync(async tx =>
        {
            var result = await tx.RunAsync("""
                              MATCH (o:User {id: $ownerId})
                              OPTIONAL MATCH (o)-[:FOLLOWS]->(followed:User)
                              WITH o, count(followed) AS followedCount
                              OPTIONAL MATCH (follower:User)-[:FOLLOWS]->(o)
                              RETURN 
                                followedCount, 
                                count(follower) AS followerCount,
                                EXISTS {
                                    MATCH (u:User {id: $userId})-[:FOLLOWS]->(o)
                                } AS isFollowing
                              """, new
                                    {
                                        ownerId = request.UserTargetId.ToString(),
                                        userId = request.UserId.ToString()
                                    });
            var record = await result.SingleOrDefaultAsync(ct);
            
            if (record is null) 
                return (FollowedCount: 0, FollowerCount: 0, IsFollowing: false);
            
            return (
                FollowedCount: record["followedCount"].As<int>(),
                FollowerCount: record["followerCount"].As<int>(),
                IsFollowing: record["isFollowing"].As<bool>()
            );
        });

        var user = await db.Users
            .AsNoTracking()
            .Where(u => u.Id == request.UserTargetId)
            .Select(u => new ProfileDto
            {
                DisplayName = u.DisplayName,
                Username = u.UserName,
                BannerUrl = u.BannerImageUrl,
                ProfileUrl = u.ProfilePictureUrl,
                FollowedCount = counts.FollowedCount,
                FollowersCount = counts.FollowerCount,
                Description = u.Description,
                IsFollowing = counts.IsFollowing,
                IsTheCurrentUser = request.UserId == u.Id
            })
            .FirstOrDefaultAsync(ct);
        
        if (user is null)
            throw new NotFoundException(Errors.UserNotFound, "User not found");
        
        return user;
    }
}