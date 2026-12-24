import { Outlet, useLocation } from "react-router-dom";
import Header from "../shared/components/header";
import Navbar from "../shared/components/navbar";

export default function ProtectedLayout() {
    const { pathname } = useLocation();
    const showHeader = !pathname.startsWith("/user");
    return (
        <>
            {showHeader && <div> <Header /> </div>}

            <main className="overflow-y-auto pb-20">
                <Outlet />
            </main>
            
            <Navbar /> 
        </>
    );
}