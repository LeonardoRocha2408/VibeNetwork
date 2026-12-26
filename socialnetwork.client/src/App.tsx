import { BrowserRouter, Route, RouterProvider, Routes } from "react-router-dom";
import { useAppState } from "./pages/useAppStore";
import { router } from "./routes/router";

export default function App() {
    const { theme } = useAppState();
    return (
        <div className={`min-h-dvh transition-all duration-300 ease-out
        ${theme === "dark" ? "theme-dark app-background" : "theme-light app-background"} overflow-x-hidden`}>
            <RouterProvider router={router} />
        </div>
    );
}
