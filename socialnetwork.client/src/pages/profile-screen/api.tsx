import { apiRequest } from '../../shared/utils/api-request';
import { Post } from '../home/interfaces';
import {FollowUser, UserProfile} from "./interfaces";

export async function getProfileScreen(
    userId: string | null | undefined,
    token: string | null |undefined): Promise<UserProfile> {
    try {
        const data = await apiRequest({
            endpoint: `api/users/get-user/${userId}`,
            token: token,
            options: {
                method: 'GET'
            }
        })
        return data;
    }
    catch (error) {
        throw new Error(`Error: ${error}`);
    }
}

export async function getUserPosts(
    userId: string | null | undefined,
    token: string | null |undefined,
    page: number): Promise<Post[]> 
{
    try {
        const data = await apiRequest({
            endpoint: `api/users/get-user-posts/${userId}/${page}`,
            token: token,
            options: {
                method: "GET"
            }
        })
        return data;
    }
    catch (error) {
        throw new Error(`Error: ${error}`);
    }
}

export async function followUser({
    followedId,
    userId,
    token,
    isFollowing,
    setIsFollowing,
    setUserProfile}: FollowUser): Promise<boolean> {
    try {
        const data = await apiRequest({
            endpoint: "api/relationships/follow-user", 
            token: token, 
            options: {
                method: "POST",
                body: JSON.stringify({
                    FollowedUserId: followedId,
                    UserId: userId,
                    isFollowing: isFollowing
                })
        }})
        setUserProfile(profile => profile ?
            {...profile, followersCount: profile.followersCount + (isFollowing ? -1 : +1)}
            : profile
        );
        setIsFollowing(prev => !prev);
        return data;
    }
    catch (error) {
        throw new Error(`Error: ${error}`);
    }
}