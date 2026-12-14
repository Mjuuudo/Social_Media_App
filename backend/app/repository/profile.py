from sqlalchemy import  select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.user import UserModel
import uuid

async def retreive_home_users ( 
        session: AsyncSession,
        id: uuid.UUID  ) -> list[UserModel]:
    query = select(UserModel).where( UserModel.id != id ).limit(5)
    result = await session.execute(query)
    return result.scalars().all()


async def retrieve_external_profile (
        session: AsyncSession,
        username: str
) -> UserModel | None:
    query = select(UserModel).where(UserModel.username == username);
    result = await session.execute(query)
    return result.scalar_one_or_none()