import { apiRequest } from '../../shared/utils/api-request';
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

export async function followUser({
    followedId,
    userId,
    token,
    isFollowing}: FollowUser): Promise<boolean> {
    try {
        const data = await apiRequest({
            endpoint: "follow-user", 
            token: token, 
            options: {
                method: "POST",
                body: JSON.stringify({
                    FollowedId: followedId,
                    UserId: userId,
                    isFollowing: isFollowing
                })
        }})
        return data;
    }
    catch (error) {
        throw new Error(`Error: ${error}`);
    }
}