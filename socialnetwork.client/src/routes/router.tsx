import { createBrowserRouter } from "react-router-dom";
import PublicLayout from "./PublicLayout";
import LoginPage from "../pages/auth/pages/login-page/login-page";
import RegisterPage from "../pages/auth/pages/register-page/register-page";
import { RoleGuard } from "./RoleGuard";
import PrivateChatLayout from "./PrivateChatLayout";
import ProtectedLayout from "./ProtectedLayout";
import HomePage from "../pages/home/home-page";
import ProfileScreen from "../pages/profile-screen/profile-screen";

export const router = createBrowserRouter([
    {
        element: <PublicLayout />,
        children: [
            {
                path: "/login",
                element: <LoginPage />
            },
            {
                path: "/register_account",
                element: <RegisterPage />
            }
        ]
    },
    {
        element: <RoleGuard allowedRoles={["User", "Admin"]} />,
        children: [
            {
                element: <ProtectedLayout />,
                children: [
                    {
                        path: "/",
                        element: <HomePage />
                    },
                    {
                        path: "user/:userId",
                        element: <ProfileScreen />
                    }
                ]
            }
        ]
    }
])