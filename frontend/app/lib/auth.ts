import { apiFetch } from "./api"
// import type { LoginData, RegisterData, UpdateProfileData, UpdateSettingsData, User } from "./types"


const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";


export async function Login ( data: LoginData ) {
    const response = await fetch ( `${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json"},
        credentials: "include",
        body: JSON.stringify(data)
    });
    
    return response;
}

export async function Register ( data: RegisterData ) {
    const response = await fetch ( `${ API_URL }/api/auth/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data)
    })

    return response;
}

export async function loadProfile( ){
    const path = "api/auth/me"

    const response = await apiFetch(path, { method: "GET", credentials: "include"} )


    return response;
}

// GET /api/auth/settings: the logged-in user's notification settings (see `UserSettings`).
export async function loadSettings( ){
    const response = await apiFetch("api/auth/settings", { method: "GET", credentials: "include"} )

    return response;
}

// PATCH /api/auth/settings: returns 204 (no body) on success.
export async function modifySettings ( data: UpdateSettingsData ) {
    const response = await apiFetch("api/auth/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify( data ),
    });

    return response;
}

export async function modifyProfile ( data: UpdateProfileData ) {
    const response = await fetch (`${API_URL}/api/auth/me`, {
        method: "PATCH",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify( data ) 
    });


    return response;
}
// First letter of the first name + first letter of the last name, e.g. "Yasmine Alaoui" -> "YA".
// Returns "?" while the user isn't loaded yet.
export function getInitials ( user: Pick<User, "first_name" | "last_name"> | null ): string {
    const initials = `${user?.first_name?.[0] ?? ""}${user?.last_name?.[0] ?? ""}`.toUpperCase();
    return initials || "?";
}


// Axios Calls

import type { LoginData, RegisterData, User  }  from "./types";
import { request } from "./api";
import { api } from "./client"



export async function loginClient ( data: LoginData ) : Promise<User> {
    const response = await api.post<User> ( "/api/auth/login", data );


    return response.data;
}

export async function registerClient ( data: RegisterData ) : Promise<User> {
    return await api.post<User> (
        "api/auth/register",
        data
    ).data;
}