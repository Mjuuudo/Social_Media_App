import { request } from "./api"



export async function loadUserProfile ( username : string ) {

    
    return await request<void> ({
        method: "GET",
        url: `api/profiles/${username}`,
    })
}