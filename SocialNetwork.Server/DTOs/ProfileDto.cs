namespace SocialNetwork.Server.DTOs;

public sealed class ProfileDto
{
    public string BannerUrl { get; set; } = string.Empty;
    public int FollowedCount { get; set; }
    public int FollowersCount { get; set; }
    public string Description { get; set; } = string.Empty;
}