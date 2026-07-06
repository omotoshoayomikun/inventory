"use client";
import React, { createContext, ReactNode, SetStateAction, useState } from "react";
import axiosClient from "../config/client";
import { ILoading } from "../lib/types";
import { createSession, readSessionPayload, SessionPayload } from "../config/session";
import { AxiosErrorResponse, handleCatchError } from "../config/utils";


type LoginFn = (username: string, password: string) => Promise<{ message: any; success: any; data: any; } | { message: any; success: any; data?: undefined; } | undefined>;
type SignUpFn = (fullname: string, username: string, password: string) => Promise<{ message: any; success: any; data: any; } | { message: any; success: any; data?: undefined; } | undefined>;

interface AppContextProviderProps {
    loginUser: LoginFn;
    signUpUser: SignUpFn;
    loading: ILoading;
    setLoading: React.Dispatch<SetStateAction<ILoading>>;
    setCurrentUser: React.Dispatch<SetStateAction<SessionPayload | null>>;
    currentUser: SessionPayload | null;
}

const AppContext = createContext<AppContextProviderProps | undefined>(undefined);

export function AppContextProvider({ children }: { children: ReactNode }) {
    const [loading, setLoading] = useState<ILoading>({ login: false });
    const [currentUser, setCurrentUser] = useState<SessionPayload | null>(null)


    const loginUser = async (username: string, password: string) => {
        setLoading((prev) => ({ ...prev, login: true }));

        try {
            const response = await axiosClient.post(`/api/auth/signin`, { username, password },
                {
                    headers: { 'Content-Type': 'application/json' },
                    withCredentials: true,
                },
            );
            const data = await response.data;

            console.log("User data", data);
            console.log("Status", response.status);

            if (response.status === 200 && data.success) {

                const id = data.data._id;
                const username = data.data.username;
                const is_admin = data.data.is_admin;
                const active = data.data.active;
                const fullname = data.data.fullname;


                await createSession({ id, username, is_admin, active, fullname } as SessionPayload)
                const user = await readSessionPayload()
                setCurrentUser(user);

                return { message: data.message, success: data.success, data: data.data }

            }

            return { message: data.message, success: data.success }

        } catch (err: unknown) {
            handleCatchError(err as AxiosErrorResponse)
        } finally {
            setLoading((prev) => ({ ...prev, login: false }));
        }
    }

    const signUpUser = async (fullname: string, username: string, password: string) => {
        setLoading((prev) => ({ ...prev, login: true }));

        try {

            const response = await axiosClient.post(`/api/auth/signup`, { fullname, username, password })

            const data = await response.data;
            console.log("User data", data);

            if (response.status === 200 && data.success) {
                return { message: data.message, success: data.success, data: data.data }
            } else {
                return { message: data.message, success: data.success }
            }


        } catch (err: unknown) {
            handleCatchError(err as AxiosErrorResponse)
        } finally {
            setLoading((prev) => ({ ...prev, login: false }));
        }

    };

    return (
        <AppContext.Provider value={{ loginUser, signUpUser, loading, setLoading, setCurrentUser, currentUser }}>
            {children}
        </AppContext.Provider>
    );
}

export function useAppContext() {
    const context = React.useContext(AppContext);
    if (!context) {
        throw new Error("useAppContext must be used within an AppContextProvider");
    }
    return context;
}