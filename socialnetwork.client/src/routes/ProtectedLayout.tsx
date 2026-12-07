import { Outlet } from "react-router-dom";
import Header from "../components/header";
import Navbar from "../components/navbar";

export default function ProtectedLayout() {
    return (
        <>
            <div>
                <Header />
            </div>

            <main>
                <Outlet />
            </main>
            
            <Navbar /> 
        </>
    );
}