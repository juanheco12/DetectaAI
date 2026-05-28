from pydantic import BaseModel
from datetime import datetime
import uuid
from app.models.report import ReportStatus


class ReportCreate(BaseModel):
    title: str
    report_type: str
    date_from: datetime | None = None
    date_to: datetime | None = None
    filters: dict | None = None


class ReportResponse(BaseModel):
    id: uuid.UUID
    tenant_id: uuid.UUID
    title: str
    report_type: str
    status: ReportStatus
    date_from: datetime | None
    date_to: datetime | None
    summary: dict | None
    file_url: str | None
    created_at: datetime
    completed_at: datetime | None

    class Config:
        from_attributes = True
