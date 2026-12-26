import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { login } from "../../api";
import { loginSchema } from "./login-schema";
import { useAppState } from "../../../../useAppStore";

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
    const navigate = useNavigate();
    const saveLogin = useAppState((state) => state.login);
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [serverError, setServerError] = useState("");

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: "", password: "" },
    });

    async function onSubmit(data: LoginValues) {
        setServerError("");

        try {
            const response = await login(data.email, data.password);
            saveLogin(response.session, response.user);
            navigate("/");
        } catch (error) {
            setServerError(error instanceof Error ? error.message : "Não foi possível entrar.");
        }
    }

    return (
        <section className="app-card w-full rounded-2xl border border-(--secondary-text-color)/30 p-6 shadow-xl">
            <h1 className="mb-1 text-center text-2xl font-bold text-(--main-text-color)">
                Login <span className="bg-(image:--logo-and-button-color) bg-clip-text text-transparent">account</span>
            </h1>
            <p className="mb-5 text-center text-[13px] text-(--secondary-text-color)">
                Type your data accounts to continue
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="flex w-full flex-col items-center">
                <div className={`mb-2 flex w-full items-center rounded-[13px] p-1 py-1.5 ${errors.email ? "border-2 border-red-500" : "border-gradient"}`}>
                    <Mail size={20} className="mx-2 text-(--secondary-text-color)" />
                    <input className="w-full border-none bg-transparent p-1 text-[13px] text-(--main-text-color) focus:outline-none" id="email" type="email" placeholder="E-mail" {...register("email")} />
                </div>
                {errors.email?.message && <span className="w-full text-sm text-red-500">{errors.email.message}</span>}

                <div className={`mb-2 flex w-full items-center rounded-[13px] p-1 py-1.5 ${errors.password ? "border-2 border-red-500" : "border-gradient"}`}>
                    <Lock size={20} className="mx-2 text-(--secondary-text-color)" />
                    <input className="w-full border-none bg-transparent p-1 text-[13px] text-(--main-text-color) focus:outline-none" id="password" type={passwordVisible ? "text" : "password"} placeholder="Password" {...register("password")} />
                    <button type="button" className="mr-2.5 text-(--main-text-color)" onClick={() => setPasswordVisible((previous) => !previous)}>
                        {passwordVisible ? <Eye size={15} /> : <EyeOff size={15} />}
                    </button>
                </div>
                {errors.password?.message && <span className="w-full text-sm text-red-500">{errors.password.message}</span>}

                {serverError && <p className="mb-2 text-sm text-red-500">{serverError}</p>}

                <button className="mt-1 w-full rounded-full bg-linear-to-r from-violet-600 via-blue-600 to-cyan-400 py-2 font-bold text-amber-50 transition duration-1000 hover:scale-[1.05] disabled:cursor-not-allowed disabled:opacity-50" type="submit" disabled={isSubmitting}>
                    Login account
                </button>
            </form>

            <p className="mt-4 text-center text-[13px] text-(--secondary-text-color)">
                Don&apos;t have an account yet? <Link to="/register_account">Sign up</Link>
            </p>
        </section>
    );
}
