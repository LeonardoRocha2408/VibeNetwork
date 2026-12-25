import { NavLink, useNavigate } from "react-router-dom";
import { useAppState } from "../../pages/useAppStore";
import { Home, Bookmark, Users, PanelLeftOpen, PanelLeftClose, Cog, MessageCircle, 
    CircleQuestionMark, SunMoon, Icon } from "lucide-react";
import { Dispatch, SetStateAction, useState } from "react";
import Switch from "./switch-button";

interface SidebarProps {
    isOpen: boolean,
    setIsOpen: Dispatch<SetStateAction<boolean>>
}

const links = [
    { to: "/", label: "Home", icon: Home },
    { to: "/saved-items", label: "Saved", icon: Bookmark},
    { to: "/friends", label: "Friends", icon: Users},
    { to: "/messages", label: "My messages", icon: MessageCircle}
];

const configurationLinks = [
    { to: "/support", label: "Support", icon: CircleQuestionMark},
    { to: "/configuration", label: "Configurations", icon: Cog}
]



export default function Sidebar({isOpen, setIsOpen}: SidebarProps) {
    const navigate = useNavigate();
    const { user, theme, toggleTheme } = useAppState();
    const [themeDarkActive, setThemeDarkActive] = useState(theme === "dark" ? true : false)

    return (
        <aside 
            className={`flex flex-col bg-(--sidebar-background) ${isOpen ? "w-60" : "w-16"} scroll-auto`}>
                <div className="flex flex-row mt-5 ml-3 gap-2">
                    <img
                        className={`app-border w-15 h-15 rounded-full cursor-pointer ${isOpen ? "visible" : "hidden"}`} 
                        src={`${user?.profilePictureUrl || "https://i.pravatar.cc/150?img=12"}`} 
                        onClick={() => navigate(`user/${user?.id}`)}/>
                    <div className={`flex flex-col justify-center h-full ${isOpen ? "visible" : "hidden"}`}>
                        <span className="text-(--main-text-color) text-[17px] font-bold">{user?.displayName}</span>
                        <span className="text-(--secondary-text-color) text-[14px]">@{user?.username}</span>
                    </div>
                    <button 
                        className={`flex text-(--secondary-text-color) ${isOpen ? "self-stretch mt-3 ml-3" : "self-center ml-1"}`} 
                        onClick={() => setIsOpen(prev => !prev)}>
                        {isOpen ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={25} />}
                    </button>
                </div>
            

            {isOpen && <hr className="w-[85%] self-center text-(--component-border) mt-4"/>}

            <nav className={`${isOpen ? "w-full mt-4 px-2.5" : "mt-4"}`}>

                {links.map(({to, label, icon: Icon}) => (
                        <NavLink 
                        key={label}
                        to={to}
                        className={
                        ({isActive}) => `flex
                            w-[90%] py-1.5 px-2.5 rounded-xl mb-2 flex-row items-center gap-2 hover:bg-(--active-item-background)
                            ${isActive ? "text-(--main-text-color) bg-(--active-item-background)" : "text-(--secondary-text-color)"}
                            ${isOpen ? "justify-start gap-3" : "justify-center"}`}
                        > 
                            <Icon size={isOpen ? 20 : 25} />
                            {isOpen && <sub className="text-[15px] mb-1.25">{label}</sub>}
                        </NavLink>
                    ))}
                    {isOpen && <hr className="w-[97%] self-center text-(--component-border) mb-2"/>}

                    {configurationLinks.map(({to, label, icon: Icon}) => (
                        <NavLink 
                        key={label}
                        to={to}
                        className={
                        ({isActive}) => `flex
                            w-[90%] py-1.5 px-2.5 rounded-xl mb-2 flex-row items-center gap-2 hover:bg-(--active-item-background)
                            ${isActive ? "text-(--main-text-color) bg-(--active-item-background)" : "text-(--secondary-text-color)"}
                            ${isOpen ? "justify-start gap-3" : "justify-center"}`}
                        > 
                            <Icon size={isOpen ? 20 : 25} />
                            {isOpen && <sub className="text-[15px] mb-1.25">{label}</sub>}
                        </NavLink>
                    ))}

                    <div
                        className={
                            `flex w-[90%] py-1.5 px-2.5 rounded-xl mb-2 
                            flex-row items-center gap-2  text-(--secondary-text-color)
                            ${isOpen ? "justify-start gap-3" : "hidden"}`}
                        > 
                            <SunMoon size={isOpen ? 20 : 25} />
                            {isOpen && <sub className="text-[15px] mb-1.25">Theme dark</sub>}
                            <Switch isActive={themeDarkActive} setIsActive={setThemeDarkActive} action={toggleTheme}/>
                    </div>

                    {isOpen && <hr className="w-[97%] self-center text-(--component-border) mt-3"/>}
            </nav>
        </aside>
    )
}