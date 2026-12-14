from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routes.authentication import router as user_router
from app.routes.file_uploading import router as files
from app.core.redis import redis_client
from app.routes.profiles import router as profile_router

app = FastAPI()
app.include_router(user_router, prefix="/api/auth")
app.include_router(files, prefix="/api/files")
app.include_router( profile_router, prefix="/api/profiles")


app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Retry-After"]
) 

@app.get("/redis-ping")
async def redis_ping( ) :
    return { "pong": await redis_client.ping()}


@app.get("/")
async def helloWorld():
    """
    Health-check endpoint.

    Used to quickly verify that the API is up and reachable
    (also exercised by `tests/test_healthy.py`).

    Returns:
        dict: A static payload `{"hello": "world"}`.
    """
    return {"hello": "world"}
