import { WritePostData } from "./validators/write-post-validator"

export interface LikePost {
    postId: string,
    userId: string | undefined,
    isLiked: boolean,
    accessToken: string | null | undefined
}

export interface GetPostsProps {
    userId: string | undefined,
    page: number,
    accessToken: string | null | undefined
}

export interface WritePostProps {
    writePostRequest: WritePostData,
    accessToken: string | null | undefined
}

export interface Post {
    id: string,
    authorId: string,
    userDisplayName: string,
    createdAt: string,
    profilePictureUrl: string,
    alreadyLiked: boolean,
    content: string,
    likesCount: number,
    commentsCount: number,
}