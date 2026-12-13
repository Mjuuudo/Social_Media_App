from fastapi import  HTTPException
from app.core.redis import redis_client
from redis.exceptions import RedisError


LOGIN_MAX_ATTEMPS = 5
LOGIN_WINDOW_MAX = 60

async def login_rate_limite(identifier: str ) -> None :
    key = f"login:attempts:{identifier.strip().lower()}"

    try:
        await redis_client.set(key, 0, ex=LOGIN_WINDOW_MAX, nx=True)
        actual_attemp = await redis_client.incr(key)

    except RedisError:
        return

    if actual_attemp >= LOGIN_MAX_ATTEMPS :
        retry_after = await redis_client.ttl(key)
        raise HTTPException( 
            status_code = 429,
            detail = "To Many Attentatives",
            headers = {"Retry-After": str(retry_after)}
        )
    return 