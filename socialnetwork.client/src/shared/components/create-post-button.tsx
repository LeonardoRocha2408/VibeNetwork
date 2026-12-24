import { Plus } from "lucide-react";
import { Dispatch, SetStateAction } from "react";

interface CreatePostButtonProps {
    setOpenWritePostScreen: Dispatch<SetStateAction<boolean>>
}
export default function CreatePost({setOpenWritePostScreen}: CreatePostButtonProps) {
    return (
        <button onClick={() => setOpenWritePostScreen(prev => !prev)}
                className="create-post-button rounded-full z-200 cursor-pointer
                p-3 md:p-4 fixed right-5 bottom-20
                md:bottom-20 md:right-10
                transition-all duration-200">
            <Plus size={30} color="white"/>
        </button>
    )
}
