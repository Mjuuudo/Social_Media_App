import boto3 
from botocore.config import Config
from botocore.exceptions import ClientError

from app.core.config import settings
from fastapi import HTTPException 

_config = Config(signature_version="s3v4", s3={"addressing_style": "path"})

_public_client = boto3.client(
    "s3",
    endpoint_url= settings.s3_endpoint_public,
    aws_access_key_id= settings.s3_access_key,
    aws_secret_access_key=settings.s3_secret_key,
    region_name= "us-east-1",
    config=_config
)

_internal_client = boto3.client(
    "s3",
    endpoint_url=settings.s3_endpoint_internal,
    aws_access_key_id= settings.s3_access_key,
    aws_secret_access_key=settings.s3_secret_key,
    region_name= "us-east-1",
    config=_config

)

def presign_put ( key: str, content_type: str, expires_seconde: int = 300) -> str :
    return _public_client.generate_presigned_url(
        "put_object",
        Params={"Bucket": settings.s3_bucket, "Key": key, "ContentType": content_type},
        ExpiresIn=expires_seconde
    )

def object_exists_sync ( key: str ) -> bool :
    try:
        _internal_client.head_object(
            Bucket=settings.s3_bucket,
            Key= key
        )
        return True
    except ClientError as error:
        if error.response["Error"]["Code"] in ( "404", "NoSuchKey", "NotFound"):
            return False
        raise 


def get_full_url( key: str ) :
    return f"{settings.s3_endpoint_public}/{settings.s3_bucket}/{key}"


def delete_object_sync ( key : str ) -> None :
    _internal_client.delete_object(
        Bucket= settings.s3_bucket,
        Key= key
    )