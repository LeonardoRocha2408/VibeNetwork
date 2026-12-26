import { Image } from "lucide-react";

interface MediaInputProps {
    value?: FileList;
    onChange: (files: FileList | undefined) => void;
}

export default function MediaInput({value, onChange}: MediaInputProps) {
    return (
        <div className="flex items-center justify-center bg-(--active-item-background) rounded-full w-10 h-10 p-6 m-2
            text-[#70698D]">
            <label 
                htmlFor="media"
                aria-label="Add image">
                    <Image size={30}/>
            </label>
            <input 
                id="media"
                type="file"
                accept="image/*"
                className="sr-only"/>
        </div>
    )
}