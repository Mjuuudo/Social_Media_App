from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.user import UserModel

import uuid
from app.repository.profile import retreive_home_users, retrieve_external_profile

async def get_users_for_home ( 
      session : AsyncSession,
    id: uuid.UUID ) -> list[UserModel] :
   return await retreive_home_users( session, id)

async def get_profile( username: str, session: AsyncSession ) -> UserModel :
   print(username)
   user = await retrieve_external_profile( session, username )

   if not user :
      raise HTTPException( status_code = 404, detail = "User That You Are Looking For Is Not Found")

   return user