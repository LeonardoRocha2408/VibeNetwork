import { NavLink } from "react-router-dom";
import { useAppState } from "../../pages/useAppStore";
import { Home, User, Search, Icon, MessageCircle } from "lucide-react";

export default function Navbar() {
    const { user } = useAppState();

    const links = [
    { id: "Home", to: "/", icon: Home },
    { id: "Search" ,to: "/search", icon: Search},
    { id: "Messages" ,to: "/messages", icon: MessageCircle},
    { id: "Profile" ,to: `/user/${user?.id}`, icon: User },
    ];

    return (
        <div className="flex flex-row fixed left-3 right-3 bottom-4
             rounded-full p-1.5 bg-(--bottom-bar) md:hidden">
            {links.map(({id, to, icon: Icon}) => (
                <NavLink 
                    key={id}
                    to={to}
                    className={
                        ({isActive}) => `flex flex-1 
                        md:w-16 md:pt-2 md:items-center flex-col justify-center items-center md:border-t-2 
                        ${isActive ? "border-[#7e22ce] text-(--main-text-color)" : "text-(--secondary-text-color) border-transparent"}`}
                > 
                    <Icon size={30} />
                </NavLink>
            ))}
        </div>
    )
}
