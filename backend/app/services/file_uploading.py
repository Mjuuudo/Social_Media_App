from app.schemas.file_uploading import UploadUrlRequest, CheckingIfFileExistsRequest
import uuid
from app.core.storage import presign_put, object_exists_sync, delete_object_sync
from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi.concurrency import run_in_threadpool
from app.models.user import UserModel
from botocore.exceptions import BotoCoreError, ClientError

Extentions = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
}

async def create_presigned_upload ( 
        data: UploadUrlRequest,
        user_id: uuid.UUID,
        data_kind: str
) :
    key = f"{data_kind}/{user_id}/{uuid.uuid4()}.{Extentions[data.content_type]}"

    url = presign_put( key, data.content_type)

    return {"upload_url": url, "key": key}


async def updating_the_avatar_url ( 
        data: CheckingIfFileExistsRequest,
        session: AsyncSession, 
        user: UserModel) :
    key = data.key

    if not key.startswith(f"avatars/{user.id}/") :
        raise HTTPException(status_code = 403, detail="You Are Not Allowed To Access Those Ressources")

    try:
        result = await run_in_threadpool(object_exists_sync, data.key)
    except Exception as error:
        # print("RUSTFS CHECK FAILED:", repr(error))
        raise HTTPException( status_code = 503, detail="Error Happend In RustFS Connection")
    
    if not result :
        raise HTTPException(status_code = 404, detail="Avatar Image Not Found")

    old_key = user.avatar_key
    user.avatar_key = data.key
    await session.commit ()
    await session.refresh(user)
    if old_key and old_key != user.avatar_key :
        try :
            await run_in_threadpool(delete_object_sync, old_key)
        except (ClientError, BotoCoreError ):
            print("Error Happend While Deleting Media From S3")
            pass


    return user


async def updating_the_cover_url ( 
        data: CheckingIfFileExistsRequest,
        session: AsyncSession, 
        user: UserModel) :
    key = data.key

    if not key.startswith(f"covers/{user.id}/") :
        raise HTTPException(status_code = 403, detail="You Are Not Allowed To Access Those Ressources")

    try:
        result = await run_in_threadpool(object_exists_sync, data.key)
    except Exception as error:
        # print("RUSTFS CHECK FAILED:", repr(error))
        raise HTTPException( status_code = 503, detail="Error Happend In RustFS Connection")
    
    if not result :
        raise HTTPException(status_code = 404, detail="Avatar Image Not Found")

    old_key = user.cover_key
    user.cover_key = data.key
    await session.commit ()
    await session.refresh(user)
    if old_key and old_key != user.cover_key :
        try :
            await run_in_threadpool(delete_object_sync, old_key)
        except (ClientError, BotoCoreError ):
            print("Error Happend While Deleting Media From S3")
            pass


    return user


async def remove_avatar_key ( user: UserModel, session: AsyncSession ) -> UserModel :
    key = user.avatar_key
    if not key:
        return user
    
    user.avatar_key = None

    await session.commit()
    await session.refresh(user)

    try :
        await run_in_threadpool(delete_object_sync, key)
    except (ClientError, BotoCoreError) :
        pass

    return user

    

    
    

    
    