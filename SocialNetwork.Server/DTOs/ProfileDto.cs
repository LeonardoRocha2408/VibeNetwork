namespace SocialNetwork.Server.DTOs;

public sealed class ProfileDto
{
    public string DisplayName { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string BannerUrl { get; set; } = string.Empty;
    public string ProfileUrl { get; set; } = string.Empty;
    public int FollowedCount { get; set; }
    public int FollowersCount { get; set; }
    public string Description { get; set; } = string.Empty;
    public bool IsFollowing { get; set; }
    public bool IsTheCurrentUser { get; set; }
}