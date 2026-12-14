import { Dispatch, SetStateAction } from "react";

export interface UserProfile {
    displayName: string;
    username: string;
    bannerUrl: string;
    profileImageUrl: string;
    followedCount: number;
    followersCount: number;
    description: string;
    isFollowing: boolean;
    isTheCurrentUser: boolean;
}

export interface FollowUser {
    followedId: string | undefined, 
    userId: string | undefined, 
    token: string | null | undefined, 
    isFollowing: boolean,
    setIsFollowing: Dispatch<SetStateAction<boolean>>,
    setUserProfile: Dispatch<SetStateAction<UserProfile | undefined>>
}