import { Dispatch, SetStateAction } from "react";

interface SwitchProps {
    isActive: boolean,
    setIsActive: Dispatch<SetStateAction<boolean>>,
    action: () => void
}

export default function Switch({isActive, setIsActive, action}: SwitchProps) {
    return (
        <button 
            type="button" 
            role="switch" 
            aria-checked={isActive}
            onClick={() => {setIsActive(prev => !prev); action()}}
            className={`flex items-center rounded-full
                        h-4 w-10 mt-1 transition-colors duration-300
                        ${isActive ? "bg-blue-600" : "bg-gray-500"}`}>
            <span className={`w-5 h-5 rounded-full 
                              transition-all duration-300 ease-out
                              ${isActive ? "translate-x-6 bg-white" : "translate-x-0 bg-gray-400"}`}/>
        </button>
    )
}