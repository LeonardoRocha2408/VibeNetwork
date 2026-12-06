import { apiRequest } from "../../shared/utils/api-request";
import { GetPostsProps, LikePost, Post } from "./interfaces";

export async function likePost({postId, userId, isLiked, accessToken}: LikePost) {
    try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/api/feed/like-post`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`
            },
            body: JSON.stringify({
                PostId: postId,
                UserId: userId,
                IsLiked: isLiked
            })
        })
        if (!response.ok)
            throw new Error("Invalid response from server")
        return true;
    }
    catch (error) {
        console.log(error);
    }
}

export async function getPosts({userId, page, accessToken}: GetPostsProps) : Promise<Post[]> {
    const response = await apiRequest({
        endpoint: "api/feed/get-feed", 
        token: accessToken, 
        options: {
        method: "POST",
        body: JSON.stringify({
            UserId: userId,
            Page: page + 1
        })
    }})
    
    return response;
}