import { useEffect, useState } from "react";
import { useAppState } from "../../useAppStore";
import PostCard from "../../shared/components/post/posts";
import { getPosts } from "./api";
import { Post } from "./interfaces";
import CreatePost from "../../shared/components/create-post-button";
import WritePostScreen from "../../shared/components/write-post-screen";
import CommentsPostScreen from "../../shared/components/comments-post-screen";
import DraggableSheet from "../../shared/draggable-sheet";

export default function HomePage() {
    const { user, session } = useAppState();
    const accessToken = session?.accessToken;
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [postScreenIsOpen, setOpenWritePostScreen] = useState(false);
    const [commentsIsOpen, setCommentsIsOpen] = useState<string | null>(null);

    useEffect(() => {
        const fetchPosts = async () => {
            try {
                const response = await getPosts({userId: user?.id, page: 0, accessToken: accessToken});
                setPosts(response)
            }
            catch (error) {
                console.error(error);
            }
            finally {
                setLoading(false);
            }            
        }
        fetchPosts();
    }, [session?.accessToken])

    return (
        <div className="h-screen w-full overflow-x-hidden">
            <PostCard 
                posts={posts} 
                userId={user?.id} 
                accessToken={session?.accessToken} 
                setCommentsIsOpen={setCommentsIsOpen}/>
            <CreatePost setOpenWritePostScreen={setOpenWritePostScreen} />
            
            <DraggableSheet onClose={() => setOpenWritePostScreen(false)} isOpen={postScreenIsOpen} >
                <WritePostScreen 
                    onClose={setOpenWritePostScreen} 
                    isOpen={postScreenIsOpen} 
                    user={user} 
                    accessToken={session?.accessToken}/>
            </DraggableSheet>

            <DraggableSheet onClose={() => setCommentsIsOpen(null)} isOpen={commentsIsOpen !== null}>
                <CommentsPostScreen isOpen={commentsIsOpen} setIsOpen={setCommentsIsOpen}/>
            </DraggableSheet>
        </div>
    );
}
