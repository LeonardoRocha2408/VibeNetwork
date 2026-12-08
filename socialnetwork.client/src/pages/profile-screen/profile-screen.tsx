import {useEffect, useState} from "react";
import { useAppState } from "../useAppStore"
import {getProfileScreen} from "./api";
import {UserProfile} from "./interfaces";
import {useParams} from "react-router-dom";
import Follow from "../../components/profile-actions/profile-buttons";

const actions = [
    {id: "posts", name: "Posts"},
    {id: "comments", name: "Comments"},
    {id: "reposts", name: "Reposts"}
]

export default function ProfileScreen() {
    const {user, session} = useAppState();
    const [userProfile, setUserProfile] = useState<UserProfile>();
    const { userId } = useParams();

    useEffect(() => {
        const fetchProfile = async () => {
            const profile = await getProfileScreen(userId, session?.accessToken);
            setUserProfile(profile);
        };
        fetchProfile();
    }, [user, session]);

    return (
        <div className="h-screen w-screen overflow-x-hidden">
            <div className="flex flex-col items-center">
                <img src="https://picsum.photos/1200/300" 
                    className="w-full h-[25vh] md:h-[30vh] select-none"/>

                <div className="flex flex-row items-center self-start gap-4 -mt-14 ml-7 md:ml-50 select-none">
                    <img src={`${userProfile?.profileImageUrl ?? "https://i.pravatar.cc/150?img=12"}`}
                        className="w-28 h-28 md:w-40 md:h-40 rounded-full"/>
                    <div className="mt-13 md:mt-5">
                        <h2 className="text-white text-2xl font-bold">{userProfile?.displayName}</h2>
                        <p>@{userProfile?.username}</p>
                    </div>
                    {user?.id !== userId && <Follow />}
                </div>
                <p className={`self-start m-5 md:mx-30 ${userProfile?.description?.trim() ? "text-white" : "text-gray-400!"}`}>
                    {userProfile?.description?.trim() || "No description"}
                </p>
            </div>
            <div className="flex flex-row w-full overflow-x-auto bg-gray-600/10 select-none">
                {actions.map((action) => (
                    <span className="flex-1 text-center text-white" 
                        key={action.id}>
                        {action.name}
                    </span>   
                ))}
            </div>
        </div>
    )
}