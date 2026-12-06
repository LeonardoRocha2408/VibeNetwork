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
    followedId: string, 
    userId: string, 
    token: string, 
    isFollowing: boolean
}