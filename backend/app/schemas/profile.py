from pydantic import BaseModel, ConfigDict
from datetime import datetime



class PublicProfile ( BaseModel ) :
    model_config = ConfigDict(from_attributes=True)

    username: str
    first_name: str
    last_name: str
    bio: str | None
    job_title: str | None
    created_at: datetime
    is_private: bool

class PrivateProfile ( BaseModel ) :
    model_config = ConfigDict ( from_attributes = True )

    username: str
    first_name: str
    last_name: str
    is_private: bool

