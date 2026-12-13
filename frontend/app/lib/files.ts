import { request } from "./api";
import type { AllowedImageType, UploadKind, UploadUrlResponse } from "./types"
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

// PUT /api/files/me/avatar returns 204 (no body): reload the user with getMe() afterwards.
export async function saveAvatarKey ( key: string ) : Promise<void> {
    await request<void> ({
        method: "PUT",
        url: "/api/files/me/avatar",
        data: {key: key}
    });
}

// PUT /api/files/me/cover returns 204 (no body): reload the user with getMe() afterwards.
export async function saveCoverKey ( key: string ) : Promise<void> {
    await request<void> ({
        method: "PUT",
        url: "/api/files/me/cover",
        data: {key: key}
    });
}





