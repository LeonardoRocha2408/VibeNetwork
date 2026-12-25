import { NavLink } from "react-router-dom";
import { useAppState } from "../../pages/useAppStore";
import { Home, Search, Bell, User, Icon } from "lucide-react";

const links = [
    { to: "/", label: "Home", icon: Home },
    { to: "/search", label: "Search", icon: Search },
    { to: "/notifications", label: "Notifications", icon: Bell },
    { to: "/profile", label: "Profile", icon: User }
];

export default function Navbar() {
    const { user } = useAppState();

    return (
        <div className="flex flex-row fixed inset-x-0 bottom-0 bg-(--bottom-bar) md:hidden">
            {links.map(({to, label, icon: Icon}) => (
                <NavLink 
                    key={label}
                    to={to}
                    className={
                        ({isActive}) => `flex flex-1 
                        md:w-16 md:pt-2 md:items-center flex-col justify-center items-center md:border-t-2 
                        ${isActive ? "border-[#7e22ce] text-(--main-text-color)" : "text-(--secondary-text-color) border-transparent"}`}
                > 
                    <Icon size={30} />
                    <span className="text-[15px] md:text-[11px]">{label}</span>
                </NavLink>
            ))}
        </div>
    )
}
