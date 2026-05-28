from pydantic import BaseModel
from datetime import datetime
import uuid


class ModuleResponse(BaseModel):
    id: uuid.UUID
    key: str
    name: str
    description: str | None
    category: str
    icon: str | None
    color: str | None
    capabilities: list | None
    min_plan: str
    requires_gpu: bool
    is_available: bool

    class Config:
        from_attributes = True


class TenantModuleResponse(BaseModel):
    id: uuid.UUID
    module_id: uuid.UUID
    is_enabled: bool
    config: dict | None
    activated_at: datetime
    module: ModuleResponse

    class Config:
        from_attributes = True


class ModuleToggle(BaseModel):
    is_enabled: bool
    config: dict | None = None
