import { MessageCircle } from "lucide-react"
import { Dispatch, SetStateAction } from "react"

interface CommentProps {
    setCommentsScreenOpen: Dispatch<SetStateAction<string | null>>
    postId: string
}

export default function CommentsButton({setCommentsScreenOpen, postId}: CommentProps) {
    return (
        <div>
            <MessageCircle 
                size={20} 
                color="var(--main-text-color)"
                onClick={() => setCommentsScreenOpen(postId)}/>
        </div>
    )
}