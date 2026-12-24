using System.Text.Json.Serialization;
using MediatR;
using SocialNetwork.Server.DTOs;

public sealed record CreatePostCommand(
    Guid UserId,
    [property: JsonPropertyName("content")] string Content,
    [property: JsonPropertyName("media")] IFormFile? Media,
    [property: JsonPropertyName("visibility")] PostVisibility Visibility
) : IRequest<PostDto>;