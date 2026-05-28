from pydantic import BaseModel
from datetime import datetime
import uuid
from app.models.detection import Severity


class DetectionResponse(BaseModel):
    id: uuid.UUID
    tenant_id: uuid.UUID
    camera_id: uuid.UUID
    module_key: str
    event_type: str
    label: str
    confidence: float
    severity: Severity
    bounding_boxes: list | None
    keypoints: dict | None
    metadata: dict | None
    frame_url: str | None
    video_clip_url: str | None
    detected_at: datetime

    class Config:
        from_attributes = True


class DetectionFilter(BaseModel):
    camera_id: uuid.UUID | None = None
    module_key: str | None = None
    severity: Severity | None = None
    date_from: datetime | None = None
    date_to: datetime | None = None
    limit: int = 50
    offset: int = 0
