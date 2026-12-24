import { Dispatch, SetStateAction } from "react";
import type {Post} from "../../../pages/home/interfaces";
import { Heart, MessageCircle, Repeat2, Icon, Ellipsis } from "lucide-react";
import { likePost } from "../../../pages/home/api";

interface LikeProps {
    isLiked: boolean;
    userId: string | undefined;
    accessToken: string | null | undefined;
    post: Post;
    setLike: Dispatch<SetStateAction<Record<string, boolean>>>;
    setLikeCount: Dispatch<SetStateAction<Record<string, number>>>;
}
export default function LikeButton({
    isLiked, 
    userId, 
    accessToken, 
    post, 
    setLike, 
    setLikeCount}: LikeProps) {
    return (
    <div className="flex items-center gap-1">  
        <Heart 
            size={20} 
            color={isLiked ? "red" : "var(--main-text-color)"} 
            fill={isLiked ? "red" : "none"}
            onClick={() => {
            const newLikedState = !isLiked

            setLike(prev => ({...prev, [post.id]: newLikedState }));
                                            
            setLikeCount(prev => ({
                ...prev, [post.id]: (prev[post.id] ?? post.likesCount) + (newLikedState ? 1 : -1)
            }));
                                            
            likePost({postId: post.id, userId: userId, isLiked: isLiked ? isLiked : false, accessToken: accessToken});
            }}/>
    </div>
    )
}
