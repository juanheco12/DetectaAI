from app.schemas.auth import TokenResponse, LoginRequest, RegisterTenantRequest
from app.schemas.tenant import TenantCreate, TenantUpdate, TenantResponse
from app.schemas.user import UserCreate, UserUpdate, UserResponse
from app.schemas.camera import CameraCreate, CameraUpdate, CameraResponse
from app.schemas.detection import DetectionResponse, DetectionFilter
from app.schemas.alert import AlertResponse, AlertUpdate
from app.schemas.module import ModuleResponse, TenantModuleResponse, ModuleToggle
from app.schemas.report import ReportCreate, ReportResponse
from app.schemas.analytics import DashboardStats, TimeSeriesData
