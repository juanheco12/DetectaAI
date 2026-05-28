from pydantic import BaseModel
from datetime import datetime


class ModuleStat(BaseModel):
    module_key: str
    module_name: str
    total_detections: int
    critical: int
    high: int
    medium: int
    low: int


class DashboardStats(BaseModel):
    total_detections_today: int
    total_alerts_pending: int
    active_cameras: int
    total_cameras: int
    active_modules: int
    critical_events_today: int
    detections_change_pct: float
    cameras_online_pct: float
    module_stats: list[ModuleStat]


class TimeSeriesPoint(BaseModel):
    timestamp: datetime
    value: int
    label: str | None = None


class TimeSeriesData(BaseModel):
    series_name: str
    data: list[TimeSeriesPoint]
