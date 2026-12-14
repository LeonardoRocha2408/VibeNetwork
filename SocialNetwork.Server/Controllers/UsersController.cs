using System.Security.Claims;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SocialNetwork.Server.Application.Users.Commands.CreateUser;
using SocialNetwork.Server.Application.Users.Commands.Login;
using SocialNetwork.Server.Application.Users.Queries.GetUser;
using SocialNetwork.Server.Application.Users.Queries.GetUserPostsQuery;
using SocialNetwork.Server.DTOs;
using SocialNetwork.Server.Services;

namespace SocialNetwork.Server.Controllers
{
    [Route("api/users")]
    [ApiController]
    public class UsersController(ISender sender) : ControllerBase
    {
        
        // ===============
        // Post endpoints
        // ===============
        
        [HttpPost("create-user")]
        public async Task<IActionResult> CreateUser(
            CreateUserCommand user, 
            CancellationToken ct = default)
        {
            var id = await sender.Send(user, ct);
            return Created($"api/user/{id}", new { id });
        }

        [HttpPost("login")]
        public async Task<IActionResult> LoginAccount(
            LoginCommand user, 
            CancellationToken ct = default)
        {
            var sessionData = await sender.Send(user, ct);
            return Ok(sessionData);
        }
        
        [HttpPost("refresh-token")]
        [Authorize]
        [ValidateToken("access")]
        public async Task<IActionResult> RefreshToken(
            UserDto user,
            HttpContext context, 
            CancellationToken ct = default)
        {
            var token = TokenGeneratorService.TokenGenerator(user);
            return Ok(token);
        }
        
        // ===============
        // Get endpoints
        // ===============
        [HttpGet("get-user/{userTargetId:guid}")]
        [Authorize]
        [ValidateToken("access")]
        public async Task<IActionResult> GetUser(
            [FromRoute] Guid userTargetId,
            CancellationToken ct = default)
        {
            var userId = HttpContext.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!Guid.TryParse(userId, out var id)) 
                return BadRequest(userId);
            
            var query = new GetUserQuery(id, userTargetId);
            var profile = await sender.Send(query, ct);
            return Ok(profile);
        }

        [HttpGet("get-user-posts/{userTargetId:guid}/{page:int}")]
        [Authorize]
        [ValidateToken("access")]
        public async Task<IActionResult> GetUserPosts(
            Guid userTargetId, 
            int page,  
            CancellationToken ct = default)
        {
            var userId = HttpContext.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!Guid.TryParse(userId, out var id))
                return BadRequest(userId);
            
            int pageSize = 20;
            var getPostsQuery = new GetUserPostsQuery(id, userTargetId, page, pageSize);
            var userPosts = await sender.Send(getPostsQuery, ct);
            return Ok(userPosts);
        }
    }
}
