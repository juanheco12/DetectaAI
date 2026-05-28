from pydantic import BaseModel
from datetime import datetime
import uuid


class TenantCreate(BaseModel):
    name: str
    slug: str
    industry: str | None = None
    plan: str = "starter"


class TenantUpdate(BaseModel):
    name: str | None = None
    industry: str | None = None
    logo_url: str | None = None
    plan: str | None = None
    max_cameras: int | None = None
    max_users: int | None = None


class TenantResponse(BaseModel):
    id: uuid.UUID
    name: str
    slug: str
    industry: str | None
    logo_url: str | None
    plan: str
    max_cameras: int
    max_users: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True
