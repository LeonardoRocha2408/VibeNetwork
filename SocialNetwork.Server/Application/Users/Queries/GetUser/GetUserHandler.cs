using MediatR;
using Microsoft.EntityFrameworkCore;
using Neo4j.Driver;
using SocialNetwork.Server.DTOs;
using SocialNetwork.Server.Infrastructure.Common.Exceptions;
using SocialNetwork.Server.Infrastructure.Persistence;

namespace SocialNetwork.Server.Application.Users.Queries.GetUser;

public class GetUserHandler(
    IDriver neoDatabase, 
    AppDbContext db) : IRequestHandler<GetUserQuery, ProfileDto>
{
    public async Task<ProfileDto> Handle(GetUserQuery request, CancellationToken ct)
    {
        await using var session = neoDatabase.AsyncSession();
        var counts = await session.ExecuteReadAsync(async tx =>
        {
            var result = await tx.RunAsync("""
                              MATCH (u:User {id: $userId})
                              OPTIONAL MATCH (u)-[:FOLLOWS]->(followed:User)
                              WITH u, count(followed) AS followedCount
                              OPTIONAL MATCH (follower:User)-[:FOLLOWS]->(u)
                              RETURN followedCount, count(follower) AS followerCount
                              """, new { userId = request.UserId.ToString() });
            var record = await result.SingleOrDefaultAsync(ct);
            
            if (record is null) 
                return (FollowedCount: 0, FollowerCount: 0);
            
            return (
                FollowedCount: record["followedCount"].As<int>(),
                FollowerCount: record["followerCount"].As<int>()
            );
        });

        var user = await db.Users
            .AsNoTracking()
            .Where(u => u.Id == request.UserId)
            .Select(u => new ProfileDto
            {
                BannerUrl = u.BannerImageUrl,
                FollowedCount = counts.FollowedCount,
                FollowersCount = counts.FollowerCount,
                Description = u.Description,
            })
            .FirstOrDefaultAsync(ct);
        
        if (user is null)
            throw new NotFoundException(Errors.UserNotFound, "User not found");
        
        return user;
    }
}