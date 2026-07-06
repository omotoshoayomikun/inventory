"use client"

import Image from "next/image";
import React, { useState } from 'react'
import { LoginSchema } from "../schema/User.schema";
import { z } from "zod";
import { toast } from "sonner";
import { useAppContext } from "../context/AppContextProvider";
import { useRouter, useSearchParams } from "next/navigation";
import { Label } from "../components/ui/label";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";

type LoginForm = z.infer<typeof LoginSchema>;

function SignInCard() {

    const { loginUser, loading } = useAppContext();
    const router = useRouter();
    const searchParams = useSearchParams();

    const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";


    const [formData, setFormData] = useState<LoginForm>({
        username: "",
        password: "",
    });

    const [errors, setErrors] = useState<Partial<Record<keyof LoginForm, string>>>({});

    // 3. Field Validation Logic
    const validateField = (field: keyof LoginForm, value: string) => {
        const fieldSchema = LoginSchema.pick({ [field]: true } as any);
        const result = fieldSchema.safeParse({ [field]: value });
        return result.success ? undefined : result.error.issues[0].message;
    };


    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const fieldName = name as keyof LoginForm;

        setFormData((prev) => ({ ...prev, [fieldName]: value }));

        // Instant error feedback
        const errorMessage = validateField(fieldName, value);
        setErrors((prev) => ({ ...prev, [fieldName]: errorMessage }));
    };


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Final Validation check
        const result = LoginSchema.safeParse(formData);

        if (!result.success) {
            const fieldErrors: any = {};
            result.error.issues.forEach((issue) => {
                fieldErrors[issue.path[0]] = issue.message;
            });
            setErrors(fieldErrors);
            toast.info("Please fix the errors in the form");
            return;
        }

        // Call Context login
        const response = await loginUser(formData.username, formData.password);
        console.log(response)
        if (response?.success) {
            router.push(callbackUrl);
        }
    };

    return (
        <form className="space-y-4 mt-4" onSubmit={(e) => handleSubmit(e)}>
            <div>
                <Label>Username</Label>
                <Input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="you@company.com"
                    hint={errors.username}
                    error={!!errors.username}
                />
            </div>
            <div>
                <Label>Password</Label>
                <Input
                    type="password"
                    name="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    hint={errors.password}
                    error={!!errors.password}
                />
            </div>
            <Button type="submit" className="w-full bg-gradient-brand" loading={loading.login}>
                Sign in
            </Button>
        </form>
    )
}

export default SignInCard