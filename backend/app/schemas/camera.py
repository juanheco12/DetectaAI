from pydantic import BaseModel
from datetime import datetime
import uuid
from app.models.camera import CameraStatus, CameraType


class CameraCreate(BaseModel):
    name: str
    description: str | None = None
    camera_type: CameraType = CameraType.IP_CAMERA
    stream_url: str | None = None
    location: str | None = None
    latitude: float | None = None
    longitude: float | None = None
    fps: int = 30
    resolution: str = "1920x1080"


class CameraUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    stream_url: str | None = None
    location: str | None = None
    latitude: float | None = None
    longitude: float | None = None
    status: CameraStatus | None = None
    is_active: bool | None = None


class CameraResponse(BaseModel):
    id: uuid.UUID
    tenant_id: uuid.UUID
    name: str
    description: str | None
    camera_type: CameraType
    stream_url: str | None
    location: str | None
    latitude: float | None
    longitude: float | None
    status: CameraStatus
    thumbnail_url: str | None
    fps: int | None
    resolution: str | None
    is_recording: bool
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True
