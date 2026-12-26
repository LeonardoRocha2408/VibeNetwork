import { Navigate, Outlet } from "react-router-dom";
import Logo from "../../images/logo.png";
import CornerGlow from "../shared/components/CornerGlow";
import { useAppState } from "../pages/useAppStore";

export default function PublicLayout() {
    const { user, session } = useAppState();

    const isAuthenticated =
        user !== null &&
        session?.accessToken != null;

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    return (
        <div className="relative flex min-h-dvh w-full items-center justify-center overflow-y-auto bg-(--background-color) px-4 py-8">
            <CornerGlow />

            <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-5">
                <img src={Logo} className="size-20" alt="Vibe" />
                <Outlet />
            </div>
        </div>
    );
}
