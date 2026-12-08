import { request } from "./api";
import { AllowedImageType, UploadKind, UploadUrlResponse, User }from "./types"
import axios from "axios";


export async function uploadFileToS3Url ( data : {kind: UploadKind, content_type: AllowedImageType }) : Promise<UploadUrlResponse>{
    const response = await request<UploadUrlResponse>( {
        method: "POST",
        url: "/api/files/me/upload-url",
        data: data
    });


    return response;
}

export async function uploadFileToS3Storage ( uploadUrl: string, file: File) : Promise<void> {

    await axios.put(uploadUrl, file, {
        headers: {
            "Content-Type": file.type
        }
    });
}

export async function saveAvatarKey ( key: string ) : Promise<User> {

    const response = await request<User> ({
        method: "PUT",
        url: "/api/files/me/avatar",
        data: {key: key}
    });


    return response;
}


export async function removeAvatart ( ) {
    return request<void>({ method: "DELETE", url: "/api/files/me/avatar" });
}


export async function handleFiles ( file: File ) {

}