import {useEffect, useRef, useState} from "react";
import { useAppState } from "../useAppStore"
import {followUser, getProfileScreen, getUserPosts} from "./api";
import {UserProfile} from "./interfaces";
import {useParams} from "react-router-dom";
import Follow from "../../shared/components/profile-actions/profile-buttons";
import { Post } from "../home/interfaces";
import PostCard from "../../shared/components/post/posts";
import { intersectObserver } from "../../shared/utils/intersection-observer";

type ProfileTab = "posts" | "comments" | "reposts";

const actions: {id: ProfileTab; name: string}[] = [
    {id: "posts", name: "Posts"},
    {id: "comments", name: "Comments"},
    {id: "reposts", name: "Reposts"}
]

export default function ProfileScreen() {
    const [loadPosts, setLoadPost] = useState(false);
    const [hasMorePosts, setHasMorePosts] = useState(false)
    const [page, setPage] = useState(1);
    const {user, session} = useAppState();
    const [userProfile, setUserProfile] = useState<UserProfile>();
    const [isFollowing, setIsFollowing] = useState(false);
    const [activeTab, setActiveTab] = useState<ProfileTab>("posts");
    const [post, setPosts] = useState<Post[]>([]);
    const { userId } = useParams();
    const observerTarget = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const fetchProfile = async () => {
            setLoadPost(true);
            const [profile, posts] = await Promise.all([
                getProfileScreen(userId, session?.accessToken),
                getUserPosts(userId, session?.accessToken, page)
            ])
            setUserProfile(profile);
            setIsFollowing(profile.isFollowing);
            setPosts(posts);
            if (posts.length === 20) {
                setPage(prev => prev + 1);
            }
        };
        fetchProfile();
        setLoadPost(false);
        setHasMorePosts(!(post.length < 20));

        const target = observerTarget.current;
        if (!target) return;
        const disconnect = intersectObserver(
            target, 
            () => getUserPosts(user?.id, session?.accessToken, page));
        return disconnect;

    }, [user, session, page]);

    const handleFollow = async () => {
        await followUser({
            followedId: userId, 
            userId: user?.id, 
            token: session?.accessToken, 
            isFollowing: isFollowing,
            setIsFollowing,
            setUserProfile
        });
    }

    return (
        <div className="h-screen w-screen overflow-x-hidden">
            
            <div className="flex flex-col items-center">
                <img src="https://picsum.photos/1200/300" 
                    className="w-full h-[25vh] md:h-[30vh] select-none mb-5"/>

                <div className="flex flex-row items-center self-start gap-4 ml-7 md:ml-50 select-none">
                    <img src={`${userProfile?.profileImageUrl ?? "https://i.pravatar.cc/150?img=12"}`}
                        className="w-25 h-25 md:w-45 md:h-45 rounded-full mb-5 -mt-30 shrink-0" alt="User picture"/>
                        
                    <div className="md:mt-0 wrap-break-word w-[50%]">
                        <div className="flex flex-row justify-between">
                        <h2 className="text-(--main-text-color) text-2xl font-bold">{userProfile?.displayName}</h2>
                        {user?.id !== userId && <Follow isFollowing={isFollowing} follow={handleFollow}/>}
                        </div>
                        <p>@{userProfile?.username}</p>
                        
                        <p className={`self-center ${userProfile?.description?.trim() ? "text-(--main-text-color)" : "text-(--secondary-text-color)!"}`}>
                                {userProfile?.description?.trim() || "No description "}
                        </p>

                        <div className="flex flex-row gap-5 text-(--main-text-color) mb-5">
                            <span className="whitespace-nowrap"><b>{userProfile?.followersCount}</b> Followers</span>
                            <span>|</span>
                            <span className="whitespace-nowrap"><b>{userProfile?.followedCount}</b> Follows</span>
                        </div>
                        
                    </div>
                    
                </div>
                
            </div>


            <div className="flex flex-row w-full overflow-x-auto bg-[var(--card-background)]/10 select-none">
                {actions.map((action) => (
                    <span className={`flex-1 text-center text-[var(--main-text-color)]
                        ${activeTab === action.id ? "border-b-2" : ""}`}
                        key={action.id}
                        onClick={() => setActiveTab(action.id)}>
                        {action.name}
                    </span>   
                ))}
            </div>
            {activeTab === "posts" && <PostCard posts={post} userId={user?.id} accessToken={session?.accessToken}/>}
            
            {loadPosts && (
                <div className="flex justify-center py-5">
                    <div className="w-8 h-8 border-4 border-[var(--secondary-text-color)] border-t-[var(--main-text-color)] rounded-full animate-spin" />
                </div>
            )}

            {!hasMorePosts && post.length > 0 && (
                <p className="text-center text-[var(--secondary-text-color)] py-5">
                    No more posts
                </p>
            )}

            {<div ref={observerTarget} className="h-10"></div>}
        </div>
    )
}
