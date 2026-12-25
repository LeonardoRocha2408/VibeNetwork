import { Outlet, useLocation } from "react-router-dom";
import Header from "../shared/components/header";
import Navbar from "../shared/components/navbar";
import Sidebar from "../shared/components/sidebar";
import { useState } from "react";

export default function ProtectedLayout() {
    const { pathname } = useLocation();
    const showHeader = !pathname.startsWith("/user");
    const [isSidebarOpen, setSidebarIsOpen] = useState(true);
    const isMobile = window.innerWidth <= 768;

    return (
        <div className="flex h-dvh w-full overflow-hidden">
            {!isMobile && <Sidebar isOpen={isSidebarOpen} setIsOpen={setSidebarIsOpen}/>}

            <div className="min-w-0 flex-1 overflow-y-auto">
                {showHeader && <Header />}
                <main className="min-w-0">
                    <Outlet />
                </main>
                
                <Navbar /> 
            </div>
        </div>
    );
}