import { apiRequest } from "../../shared/utils/api-request";
import { GetPostsProps, LikePost, Post, WritePostProps } from "./interfaces";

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

export async function writePost({writePostRequest, accessToken}: WritePostProps) : Promise<Post> {
    const formData = new FormData();

    formData.append("Content", writePostRequest.content);
    formData.append("Visibility", String(writePostRequest.visibility));
    formData.append("FollowersCount", "0");

    if (writePostRequest.media?.length) {
        formData.append("Media", writePostRequest.media[0]);
    }

    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/feed/create-post`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${accessToken}`
        },
        body: formData
    })
    if (!response.ok)
        throw new Error(`Error HTTP: ${response.status}`);

    return await response.json();
}