import { NavLink } from "react-router-dom";
import Logo from "../../../images/logo.png";
import {useAppState} from "../../pages/useAppStore";
import { Search, Bell } from "lucide-react";

export default function Header() {
    const { theme } = useAppState();
    const isMobile = innerWidth <= 768;

    return (
        <header
            className="relative flex items-center py-1 pl-4 mb-0.5 border-b border-[#7e22ce]/50">
            <img src={Logo} className="w-15" alt="Vibe network symbol"/>
            <h1 className="text-[30px] bg-(image:--logo-and-button-color)
            bg-clip-text text-transparent font-bold">
                Vibe
            </h1>

            <div className="absolute right-5 flex gap-2">
                {!isMobile && 
                <NavLink 
                    to="/search"
                    className={
                        ({isActive}) => `flex items-center p-1.75 rounded-full hover:bg-(--active-item-background)
                        ${isActive ? "text-(--main-text-color) bg-(--active-item-background)" : 
                        "text-(--secondary-text-color)"}`}> 
                    <Search size={25}/> 
                </NavLink>}

                <NavLink 
                    to="/notification"
                    className={
                        ({isActive}) => `flex items-center p-1.75 rounded-full hover:bg-(--active-item-background)
                        ${isActive ? "text-(--main-text-color) bg-(--active-item-background)" : 
                        "text-(--secondary-text-color)"}`}> 
                    <Bell size={25}/> 
                </NavLink>
            </div>
        </header>
    )
}
