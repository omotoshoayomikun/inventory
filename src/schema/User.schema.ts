import { z } from "zod";

export const UserSchema = z.object({
    user_id: z.string().min(1, "User ID is required"),
    username: z.string().min(6, "Username must be at least 6 characters long"),
    name: z.string().min(2, "Name must be at least 2 characters long")
});

export const LoginSchema = z.object({
    username: z.string().min(6, "Username must be at least 6 characters long"),
    password: z.string().min(6, "Password must be at least 6 characters long")
});

export const SignUpSchema = z.object({
    fullname: z.string().min(2, "Full name must be at least 2 characters long"),
    username: z.string().min(6, "Username must be at least 6 characters long"),
    password: z.string().min(6, "Password must be at least 6 characters long")
});