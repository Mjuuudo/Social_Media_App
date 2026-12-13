// import type { LoginData, RegisterData, UpdateProfileData, UpdateSettingsData, User } from "./types"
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