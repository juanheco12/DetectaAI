from pydantic import BaseModel, EmailStr


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    tenant_id: str
    role: str
    full_name: str


class RegisterTenantRequest(BaseModel):
    tenant_name: str
    tenant_slug: str
    industry: str | None = None
    admin_email: EmailStr
    admin_password: str
    admin_full_name: str
