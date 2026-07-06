"use client"

import Image from "next/image";
import React, { useState } from 'react'
import { SignUpSchema } from "../schema/User.schema";
import { z } from "zod";
import { toast } from "sonner";
import { useAppContext } from "../context/AppContextProvider";
import { useRouter } from "next/navigation";
import { Label } from "../components/ui/label";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";


type SignUpForm = z.infer<typeof SignUpSchema>;

function SignUpCard() {

    const { signUpUser, loading } = useAppContext();

    const [formData, setFormData] = useState<SignUpForm>({
        fullname: "",
        username: "",
        password: "",
    });

    const [errors, setErrors] = useState<Partial<Record<keyof SignUpForm, string>>>({});


    // 3. Field Validation Logic
    const validateField = (field: keyof SignUpForm, value: string) => {
        const fieldSchema = SignUpSchema.pick({ [field]: true } as any);
        const result = fieldSchema.safeParse({ [field]: value });
        return result.success ? undefined : result.error.issues[0].message;
    };


    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const fieldName = name as keyof SignUpForm;

        setFormData((prev) => ({ ...prev, [fieldName]: value }));

        // Instant error feedback
        const errorMessage = validateField(fieldName, value);
        setErrors((prev) => ({ ...prev, [fieldName]: errorMessage }));
    };


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Final Validation check
        const result = SignUpSchema.safeParse(formData);

        if (!result.success) {
            const fieldErrors: any = {};
            result.error.issues.forEach((issue) => {
                fieldErrors[issue.path[0]] = issue.message;
            });
            setErrors(fieldErrors);
            toast.info("Please fix the errors in the form");
            return;
        }

        // Call Context sign up
        const response = await signUpUser(formData.fullname, formData.username, formData.password);
        console.log("Sign up response:", response);
        if (response?.success) {
            setFormData({ fullname: "", username: "", password: "" });
            toast.success("Account created successfully! Please log in.");

        } 
        // else {
        //     toast.error(response?.message || "Failed to create account.");
        // }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div>
                <Label>Full name</Label>
                <Input
                    name="fullname"
                    value={formData.fullname}
                    onChange={handleChange}
                    placeholder="Jane Doe"
                    hint={errors.fullname}
                    error={!!errors.fullname}
                />
            </div>
            <div>
                <Label>Username</Label>
                <Input type="email"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    hint={errors.username}
                    error={!!errors.username}
                />
            </div>
            <div>
                <Label>Password</Label>
                <Input
                    type="password"
                    name="password"
                    minLength={6} value={formData.password}
                    onChange={handleChange}
                    hint={errors.password}
                    error={!!errors.password}
                />
            </div>
            <Button 
            type="submit" className="w-full bg-gradient-brand" loading={loading.login}>Create account</Button>
        </form>
    )
}

export default SignUpCard