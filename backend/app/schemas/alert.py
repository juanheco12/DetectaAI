from pydantic import BaseModel
from datetime import datetime
import uuid
from app.models.alert import AlertStatus


class AlertResponse(BaseModel):
    id: uuid.UUID
    tenant_id: uuid.UUID
    detection_id: uuid.UUID | None
    title: str
    message: str
    severity: str
    status: AlertStatus
    module_key: str | None
    camera_name: str | None
    notification_sent: bool
    created_at: datetime

    class Config:
        from_attributes = True


class AlertUpdate(BaseModel):
    status: AlertStatus
