from fastapi import APIRouter, Depends, HTTPException
from app.schemas.profile import PublicProfile
from app.core.database import get_session
from app.dependencies import get_current_user
from app.models.user import UserModel
from sqlalchemy.ext.asyncio import AsyncSession
from app.services.profile import get_users_for_home, get_profile
from app.schemas.profile import PublicProfile

router = APIRouter( tags=["profile"] )

@router.get( "/home", status_code=200,  response_model=list[PublicProfile])
async def get_home_pages ( 
    user: UserModel = Depends ( get_current_user ),
    session: AsyncSession = Depends ( get_session )
) :
    return await get_users_for_home(session, user.id)

@router.get( "/{username}", status_code = 200, response_model=PublicProfile)
async def get_exact_profile ( 
    username: str,
    user: UserModel = Depends( get_current_user ),
    session: AsyncSession = Depends ( get_session )
) :
    if user.username.strip().lower() == username.strip().lower() :
        raise HTTPException(status_code = 422, detail = "You Cant Use This Endpoint To Lookup Into Your Profile")

    return await get_profile( username.strip().lower(), session )