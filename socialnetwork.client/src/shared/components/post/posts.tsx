import { Dispatch, SetStateAction, useState } from "react";
import { Heart, MessageCircle, Repeat2, Icon, Ellipsis } from "lucide-react";
import { getTimeAgo } from "../../utils/get-time";
import LikeButton from "./like-post-button"
import { useNavigate } from "react-router-dom";
import { Post } from "../../../pages/home/interfaces";
import CommentsButton from "./comment-post-button";

interface PostProps {
    posts: Post[],
    userId: string | undefined,
    accessToken: string | null | undefined,
    setCommentsIsOpen: Dispatch<SetStateAction<string | null>>
}

export default function PostCard({posts, userId, accessToken, setCommentsIsOpen}: PostProps) {
    const navigate = useNavigate();
    const [like, setLike] = useState<Record<string, boolean>>({});
    const [likeCount, setLikeCount] = useState<Record<string, number>>(() => 
            Object.fromEntries(posts.map(post => [post.id, post.likesCount])))
    const [reposted, setReposted] = useState(false)

    return (
        <div className="flex flex-col items-center justify-center select-none mt-3">
            {posts.map((post) => {
                const isLiked = like[post.id] ?? post.alreadyLiked;
                return (
                <div key={post.id} 
                    className="app-card m-2 px-5 md:px-7 py-5 rounded-2xl w-[90%] md:w-[60%]">

                    <div className="flex items-center gap-1.5 text-[15px]">
                        <img src={`${post.profilePictureUrl || "https://i.pravatar.cc/150?img=12"}`} 
                             className="rounded-[50%] w-[12%] md:w-[6%]"
                             onClick={() => navigate(`/user/${post.authorId}`)}
                        />
                        <div className="flex flex-col">
                            <b>
                                <span>{post.userDisplayName}</span>
                            </b>
                            <span className="text-[13px]">{getTimeAgo(post.createdAt)}</span>
                            
                        </div>
                        <Ellipsis size={20} color="var(--main-text-color)" className="ml-auto self-start cursor-pointer" />
                    </div>

                    <p className="my-2">
                        {post.content}
                    </p>

                    <div className="flex items-center justify-between select-none gap-2">
                        <div className="flex items-center gap-2">
                            <LikeButton 
                                isLiked={isLiked ? isLiked : post.alreadyLiked}
                                userId={userId}
                                accessToken={accessToken}
                                post={post}
                                setLike={setLike}
                                setLikeCount={setLikeCount}
                                />
                            <span>{likeCount[post.id] ?? post.likesCount}</span>
                        </div>

                        <div className="flex items-center gap-2">
                            <CommentsButton setCommentsScreenOpen={setCommentsIsOpen} postId={post.id}/>
                            <span>{post.commentsCount}</span>
                        </div>

                        <div className="flex items-center gap-2">
                            <Repeat2 size={20} color="var(--main-text-color)"/>
                            <span>0</span>
                        </div>
                    </div>
                </div>
                )
            })}
        </div>
    )
}
