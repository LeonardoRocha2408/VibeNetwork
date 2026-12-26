import { Eye, EyeOff, Lock, LockKeyhole, Mail, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { register } from "../../api";
import PasswordRequirements from "../../components/password-requeriments";
import { registerSchema } from "./register-schemas";

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
    const navigate = useNavigate();
    const [passwordVisible, setPasswordVisible] = useState<Record<string, boolean>>({});
    const [serverError, setServerError] = useState("");

    const {
        register: registerField,
        handleSubmit,
        watch,
        formState: { errors, isSubmitting, isValid },
    } = useForm<RegisterValues>({
        resolver: zodResolver(registerSchema),
        mode: "onChange",
        defaultValues: {
            email: "",
            username: "",
            password: "",
            confirmPassword: "",
        },
    });

    async function onSubmit(data: RegisterValues) {
        setServerError("");

        try {
            await register(data.email, data.username, data.password);
            navigate("/login");
        } catch (error) {
            setServerError(error instanceof Error ? error.message : "Não foi possível criar a conta.");
        }
    }

    function passwordType(field: "password" | "confirmPassword") {
        return passwordVisible[field] ? "text" : "password";
    }

    return (
        <section className="app-card w-full rounded-2xl border border-(--secondary-text-color)/30 p-6 shadow-xl">
            <h1 className="mb-1 text-center text-2xl font-bold text-(--main-text-color)">
                Create <span className="bg-(image:--logo-and-button-color) bg-clip-text text-transparent">account</span>
            </h1>
            <p className="mb-5 text-center text-[13px] text-(--secondary-text-color)">
                Type your data accounts to continue
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="flex w-full flex-col items-center">
                <div className={`mb-2 flex w-full items-center rounded-[13px] p-1 py-1.5 ${errors.email ? "border-2 border-red-500" : "border-gradient"}`}>
                    <Mail size={20} className="mx-2 text-(--secondary-text-color)" />
                    <input className="w-full border-none bg-transparent p-1 text-[13px] text-(--main-text-color) focus:outline-none" id="email" type="email" placeholder="E-mail" {...registerField("email")} />
                </div>
                {errors.email?.message && <span className="w-full text-sm text-red-500">{errors.email.message}</span>}

                <div className={`mb-2 flex w-full items-center rounded-[13px] p-1 py-1.5 ${errors.username ? "border-2 border-red-500" : "border-gradient"}`}>
                    <User size={20} className="mx-2 text-(--secondary-text-color)" />
                    <input className="w-full border-none bg-transparent p-1 text-[13px] text-(--main-text-color) focus:outline-none" id="username" type="text" placeholder="Username" {...registerField("username")} />
                </div>
                {errors.username?.message && <span className="w-full text-sm text-red-500">{errors.username.message}</span>}

                <div className={`mb-2 flex w-full items-center rounded-[13px] p-1 py-1.5 ${errors.password ? "border-2 border-red-500" : "border-gradient"}`}>
                    <Lock size={20} className="mx-2 text-(--secondary-text-color)" />
                    <input className="w-full border-none bg-transparent p-1 text-[13px] text-(--main-text-color) focus:outline-none" id="password" type={passwordType("password")} placeholder="Password" {...registerField("password")} />
                    <button type="button" className="mr-2.5 text-(--main-text-color)" onClick={() => setPasswordVisible((previous) => ({ ...previous, password: !previous.password }))}>
                        {passwordVisible.password ? <Eye size={15} /> : <EyeOff size={15} />}
                    </button>
                </div>
                {errors.password?.message && <span className="w-full text-sm text-red-500">{errors.password.message}</span>}

                <div className={`mb-2 flex w-full items-center rounded-[13px] p-1 py-1.5 ${errors.confirmPassword ? "border-2 border-red-500" : "border-gradient"}`}>
                    <LockKeyhole size={20} className="mx-2 text-(--secondary-text-color)" />
                    <input className="w-full border-none bg-transparent p-1 text-[13px] text-(--main-text-color) focus:outline-none" id="confirmPassword" type={passwordType("confirmPassword")} placeholder="Confirm password" {...registerField("confirmPassword")} />
                    <button type="button" className="mr-2.5 text-(--main-text-color)" onClick={() => setPasswordVisible((previous) => ({ ...previous, confirmPassword: !previous.confirmPassword }))}>
                        {passwordVisible.confirmPassword ? <Eye size={15} /> : <EyeOff size={15} />}
                    </button>
                </div>
                {errors.confirmPassword?.message && <span className="w-full text-sm text-red-500">{errors.confirmPassword.message}</span>}

                <PasswordRequirements password={watch("password")} />

                {serverError && <p className="mb-2 text-sm text-red-500">{serverError}</p>}

                <button className="mt-1 w-full rounded-full bg-linear-to-r from-violet-600 via-blue-600 to-cyan-400 py-2 font-bold text-amber-50 transition duration-1000 hover:scale-[1.05] disabled:cursor-not-allowed disabled:opacity-50" type="submit" disabled={!isValid || isSubmitting}>
                    Create account
                </button>
            </form>

            <p className="mt-4 text-center text-[13px] text-(--secondary-text-color)">
                Already have an account? <Link to="/login">Sign in</Link>
            </p>
        </section>
    );
}
