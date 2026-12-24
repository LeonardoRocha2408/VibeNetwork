import Logo from "../../../images/logo.png";
import {useAppState} from "../../pages/useAppStore";

export default function Header() {
    const { theme } = useAppState();
    return (
        <header
            className="flex items-center py-1 pl-4 mb-0.5 border-b border-[#7e22ce]/50">
            <img src={Logo} className="w-15" alt="Vibe network symbol"/>
            <h1 className="text-[30px] bg-(image:--logo-and-button-color)
            bg-clip-text text-transparent font-bold">
                Vibe
            </h1>
        </header>
    )
}
