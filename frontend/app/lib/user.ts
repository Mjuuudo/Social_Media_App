import { api } from "./client"
import { request } from "./api"
import type { User, UpdateProfileData, UserSettings, UpdateSettingsData } from "./types"

export async function getMe ( )  : Promise<User>{
    
    return await request<User>( "/api/auth/me" );
}


export async function getMySettings ( ) : Promise<UserSettings> {

    return await request<UserSettings>("/api/auth/settings");
}

export async function updateMe ( data: UpdateProfileData ) : Promise<void> {
    return await request<void>({
        method: "PATCH",
        url: "/api/auth/me",
        data: data
    });
}

export async function updateMySettings ( data: UpdateSettingsData ) {

    return await request<void> ({
        method: "PATCH",
        url: "/api/auth/settings",
        data: data
    });
}

export async function removeAvatar ( ) {


    return await request<void> ( {
        method: "DELETE",
        url: "/api/files/me/avatar",
    });
}