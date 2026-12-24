using SocialNetwork.Server.Constants;

namespace SocialNetwork.Server.DTOs;
public sealed class PostDto
{
    public Guid Id { get; set; }
    public Guid AuthorId { get; set; }
    public string UserDisplayName { get; set; } = string.Empty;
    public DateTimeOffset CreatedAt { get; set; }
    public string Content { get; set; } = string.Empty;
    public PostType PostType { get; set; }
    public bool AlreadyLiked { get; set; }
    public int CommentsCount { get; set; }
    public int LikesCount { get; set; }
    public int PageSize { get; set; } = 20;
}