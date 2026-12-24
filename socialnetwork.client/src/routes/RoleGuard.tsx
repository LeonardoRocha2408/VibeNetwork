import { useAppState } from "../pages/useAppStore";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import TokenRefreshManager from "./TokenRefreshManager";
import Navbar from "../shared/components/navbar";

interface RoleGuardProps {
    allowedRoles: ("User" | "Admin")[];
}

export function RoleGuard({allowedRoles}: RoleGuardProps) {
    const {user, session, logout} = useAppState();;
    const location = useLocation();

    if (!session?.accessToken || !user || new Date(session.expireAt) < new Date()) {
        logout();
        return <Navigate to="/login" state={{from: location}} replace/>
    }
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/forbbiden"/>
    }

    return ( <> <TokenRefreshManager /> <Outlet /> </>)
}
