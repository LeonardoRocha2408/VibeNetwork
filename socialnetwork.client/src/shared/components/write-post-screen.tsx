import {Dispatch, useEffect, SetStateAction} from "react";
import { X } from "lucide-react";
import {User} from "../../useAppStore";
import Combobox from "./combobox";
import { Controller, useForm } from "react-hook-form";
import { WritePostData, writePostSchema } from "../../pages/home/validators/write-post-validator";
import { zodResolver } from "@hookform/resolvers/zod";
import { writePost } from "../../pages/home/api";
import MediaInput from "./media-input";

interface WritePostScreenProps {
    isOpen: boolean;
    onClose: Dispatch<SetStateAction<boolean>>;
    user: User | null;
    accessToken: string | null | undefined
}

const visibilityOptions = [
    {value: 0, name: "Public"},
    {value: 1, name: "Private"},
]

export default function WritePostScreen({ onClose, isOpen, user, accessToken }: WritePostScreenProps) {
    const {
        register,
        control,
        handleSubmit,
        formState: {errors},
    } = useForm<WritePostData>({
        resolver: zodResolver(writePostSchema),
        defaultValues: {
            content: "",
            visibility: 0,
            media: undefined
        }
    })
    
    const submit = async (data: WritePostData) => {
        const response = await writePost({writePostRequest: data, accessToken: accessToken})
    }

    return (
        <section
            className={`fixed inset-0 h-screen w-screen z-999 bg-(--background-color)
                transition-transform duration-300 ease-out ${isOpen ? "translate-y-0" : "translate-y-full"}`}>

            <div
                className="flex flex-row gap-4 text-(--main-text-color) w-full border-b
                    border-(--textarea-border) py-3 px-6"
                    aria-label="fechar">

                <X size={25} color="var(--main-text-color)" onClick={() => onClose(prev => !prev)}/>
                <span>New post</span>

            </div>

            <div className="flex flex-row my-5 mx-3 gap-3">
                <img
                    className="w-[20%] md:w-15 md:h-15 rounded-full"
                    src={user?.profilePictureUrl?.trim() || "https://i.pravatar.cc/150?img=12"}
                    alt="User picture"/>

                <div className="flex flex-col py-2 text-center">
                    <span className="self-baseline text-(--main-text-color) font-bold">{user?.displayName}</span>
                    
                    <Controller
                        name="visibility"
                        control={control}
                        render={({field}) => 
                        <Combobox 
                            options={visibilityOptions}
                            value={field.value} 
                            onChange={field.onChange}/>}
                    />
                </div>
            </div>

            <form className="flex flex-col items-center justify-center mt-6" onSubmit={handleSubmit(submit)}>
                <textarea
                    className="textarea-color text-(--main-text-color) rounded-[10px] resize-none bg-(--textarea-background)
                               w-[90%] md:w-4/5 h-60 mx-auto py-3 px-5
                               focus:outline-none focus:ring-0"
                    placeholder="Write a post..."
                    {...register("content")}
                />

                <Controller 
                    name="media"
                    control={control}
                    render={({field}) =>
                    <MediaInput 
                        value={field.value}
                        onChange={field.onChange}/>}
                />
                <button type="submit">Enviar para teste</button>
            </form>
        </section>
    );
}
