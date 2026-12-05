from pydantic import BaseModel
from typing import Literal


class UploadUrlRequest ( BaseModel ):
    kind: Literal["avatars", "covers"]
    content_type: Literal["image/jpeg", "image/png", "image/webp"]

class CheckingIfFileExistsRequest ( BaseModel ) :
    key: str


class deleteAvatarRequest ( BaseModel ) :
    key : str