import React, { Dispatch, SetStateAction, useRef, useState } from "react"
import DraggableSheet from "../draggable-sheet"

interface CommentsPostScreenProps {
    isOpen: string | null,
    setIsOpen: Dispatch<SetStateAction<string | null>>
}

export default function CommentsPostScreen({isOpen, setIsOpen}: CommentsPostScreenProps) {
    return (
        <section className={`h-full overflow-y-auto bg-(--card-background)`}
        >
        </section>
    )
}