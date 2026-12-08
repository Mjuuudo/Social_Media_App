from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.schemas.file_uploading import UploadUrlRequest, CheckingIfFileExistsRequest, deleteAvatarRequest
from app.dependencies import get_current_user, get_session
from app.schemas.user import loggedInUser

from app.services.file_uploading import create_presigned_upload, updating_the_avatar_url, updating_the_cover_url, remove_avatar_key



router = APIRouter(tags=["File Uploading"])


@router.post("/me/upload-url", status_code = 200) 
async def create_upload_url ( 
    data: UploadUrlRequest,
    user: loggedInUser = Depends( get_current_user )
) :
    return await create_presigned_upload( data, user.id, data.kind)


@router.put("/me/avatar", status_code = 204)
async def update_avatar_url ( 
    data: CheckingIfFileExistsRequest,
    session: AsyncSession = Depends( get_session),
    user: loggedInUser = Depends( get_current_user)
) :

    # 204 = no body; the frontend reloads the profile to get the new avatar_url
    await updating_the_avatar_url(data, session, user)

@router.put("/me/cover", status_code = 204 ) 
async def update_cover_url (
    data: CheckingIfFileExistsRequest,
    session: AsyncSession = Depends( get_session ),
    user: loggedInUser = Depends( get_current_user )
) :

    # 204 = no body; the frontend reloads the profile to get the new cover_url
    await updating_the_cover_url(data, session, user)


@router.delete("/me/avatar", status_code = 200)
async def remove_profile(
    user : loggedInUser = Depends( get_current_user ),
    session: AsyncSession = Depends( get_session )
) : 
    return await remove_avatar_key(user, session)
