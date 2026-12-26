import { ChevronDown, Globe, GlobeLock } from "lucide-react";
import { useEffect, useState } from "react";

interface Options {
    value: number,
    name: string
}

interface ComboboxProps {
    options: Options[],
    value: number,
    onChange: (value: number) => void
}

export default function Combobox({options, value, onChange}: ComboboxProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [selected, setSelected] = useState(options[0])

    useEffect(() => {
        onChange(options[0].value)
    }, [])

    return (
        <div className="rounded-lg bg-(--card-background) text-(--main-text-color)">
            <button 
                className="inline-flex items-center gap-1 py-0.5 px-2"
                onClick={() => setIsOpen(prev => !prev)}>
                {selected.name === "Public" ? <Globe size={18}/> : <GlobeLock size={18}/>} 
                {selected.name} <ChevronDown size={18} />
            </button>

            <div 
                className={`absolute z-50 mt-2 rounded-lg bg-(--card-background)
                transition-all duration-200 ease-out overflow-hidden
                ${isOpen ? "visible translate-y-0 scale-y-100 opacity-100" : 
                "invisible -translate-y-1 scale-y-95 opacity-0"}`}>
                    {options
                    .filter(option => option.name !== selected.name)
                    .map((option) => (
                        <button onClick={() => {
                            onChange(option.value)
                            setIsOpen(false);
                            setSelected(option)
                        }}
                        className="block w-full px-2 text-left hover:bg-white/30">
                            {option.name}
                        </button>
                    ))}
                </div>
        </div>
    )
}