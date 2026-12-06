import { useEffect, useState } from "react";
import { useAppState } from "../useAppStore";
import PostCard from "../../components/post/posts";
import { getPosts } from "./api";
import { Post } from "./interfaces";

export default function HomePage() {
    const { user, session } = useAppState();
    const accessToken = session?.accessToken;
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);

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
            <PostCard posts={posts} userId={user?.id} accessToken={session?.accessToken}/>
        </div>
    );
}