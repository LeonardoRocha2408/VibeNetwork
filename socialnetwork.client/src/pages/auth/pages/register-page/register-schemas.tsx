import { z } from "zod";
import { isValidPassword } from "../../components/password-validation";

export const registerSchema = z.object({
    email: z.email("Invalid e-mail"),
    username: z
    .string()
    .min(1)
    .max(20)
    .regex(/^[a-zA-Z0-9_]+$/, "Use only letter, numbers and _"),
    password: z.string().refine(isValidPassword, "Password does not meet the requirements"),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
});
