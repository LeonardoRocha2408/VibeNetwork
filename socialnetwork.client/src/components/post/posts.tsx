import { useState } from "react";
import { Heart, MessageCircle, Repeat2, Icon, Ellipsis } from "lucide-react";
import { getTimeAgo } from "../../utils/get-time";
import LikeButton from "./buttons"
import { useNavigate } from "react-router-dom";

export interface Post {
    id: string,
    userDisplayName: string,
    createdAt: string,
    profilePictureUrl: string,
    alreadyLiked: boolean,
    content: string,
    likesCount: number,
    commentsCount: number,
}

interface PostProps {
    posts: Post[],
    userId: string | undefined,
    accessToken: string | null | undefined
}


export default function PostCard({posts, userId, accessToken}: PostProps) {
    const navigate = useNavigate();
    const [like, setLike] = useState<Record<string, boolean>>({});
    const [likeCount, setLikeCount] = useState<Record<string, number>>(() => 
            Object.fromEntries(posts.map(post => [post.id, post.likesCount])))
    const [reposted, setReposted] = useState(false)

    return (
        <div className="flex flex-col items-center justify-center select-none">
            {posts.map((post) => {
                const isLiked = like[post.id] ?? post.alreadyLiked;
                return (
                <div key={post.id} 
                    className="app-card m-2 px-5 md:px-7 py-5 rounded-2xl w-[90%] md:w-[60%]">

                    <div className="flex items-center gap-1.5 text-[15px]">
                        <img src={`${post.profilePictureUrl || "https://i.pravatar.cc/150?img=12"}`} 
                             className="rounded-[50%] w-[12%] md:w-[6%]"
                             onClick={() => navigate(`/user/${userId}`)}
                        />
                        <div className="flex flex-col">
                            <b>
                                <span>{post.userDisplayName}</span>
                            </b>
                            <span className="text-[13px]">{getTimeAgo(post.createdAt)}</span>
                            
                        </div>
                        <Ellipsis size={20} color="black" className="ml-auto self-start cursor-pointer" />
                    </div>

                    <p className="my-2">
                        {post.content}
                    </p>

                    <div>
                        <span className="mr-2">Likes: {likeCount[post.id] ?? post.likesCount}</span>
                        <span>Comments: {post.commentsCount}</span>
                    </div>

                    <div className="flex items-center justify-between select-none gap-2">
                        <LikeButton 
                            isLiked={isLiked ? isLiked : post.alreadyLiked}
                            userId={userId}
                            accessToken={accessToken}
                            post={post}
                            setLike={setLike}
                            setLikeCount={setLikeCount}
                            />


                        <div className="flex items-center gap-1">
                            <MessageCircle size={20} color="white"/>
                        </div>

                        <div className="flex items-center gap-1">
                            <span>0</span>
                            <Repeat2 size={20} color="white"/>
                        </div>
                    </div>
                </div>
                )
            })}
        </div>
    )
}