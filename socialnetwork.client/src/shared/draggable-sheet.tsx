import React, { useRef, useState } from "react";

interface DraggableSheetProps {
    children: React.ReactNode,
    isOpen: boolean,
    onClose: () => void;
}

export default function DraggableSheet({children, isOpen, onClose}: DraggableSheetProps) {
    const [dragY, setDragY] = useState(0);
    const [isDragging, setIsDragging] = useState(false);

    const startY = useRef(0);
    const currentY = useRef(0);

    function handlePointerDown(event: React.PointerEvent) {
        startY.current = event.clientY;
        currentY.current = 0;
        setIsDragging(true);

        event.currentTarget.setPointerCapture(event.pointerId);
    }

    function handlePointerMove(event: React.PointerEvent) {
        if (!isDragging) return;

        const distance = Math.max(0, event.clientY - startY.current);
        currentY.current = distance;
        setDragY(distance);
    }

    function handlePointerUp() {
        setIsDragging(false);

        if (currentY.current > 200) {
            onClose();
        }
        setDragY(0);
    }

    return (
        <section className={`fixed inset-0 z-999 bg-black/30 transition-opacity duration-500 ease-out
                            backdrop-blur-[3px] ${isOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
                 onClick={(event) => {if (event.target === event.currentTarget) onClose()}}
        >
            <div
                className={`fixed inset-0 bg-(--background-color) rounded-t-4xl mt-15 scroll-auto
                            ${isDragging ? "transition-none" : "transition-transform duration-600 ease-out"}
                            ${isOpen ? "translate-y-0" : "translate-y-full"}`}
                style={{transform: `translateY(${dragY}px)`}}
            >
                <div
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className="touch-none flex justify-center border-b border-(--textarea-border) py-3 px-6"
                >
                    <div className="rounded-full bg-gray-500 w-[20%] md:w-[10%] h-2"></div>
                </div>
                {children}
            </div>
        </section>
    )
}