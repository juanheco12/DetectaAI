from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from datetime import datetime, timezone, timedelta
from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.models.detection import Detection, Severity
from app.models.alert import Alert, AlertStatus
from app.models.camera import Camera, CameraStatus
from app.models.ai_module import TenantModule
from app.schemas.analytics import DashboardStats, ModuleStat, TimeSeriesData, TimeSeriesPoint

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/dashboard", response_model=DashboardStats)
async def dashboard_stats(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    tid = current_user.tenant_id
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)

    total_detections_today = await db.scalar(
        select(func.count(Detection.id)).where(
            Detection.tenant_id == tid,
            Detection.detected_at >= today_start,
        )
    ) or 0

    critical_today = await db.scalar(
        select(func.count(Detection.id)).where(
            Detection.tenant_id == tid,
            Detection.detected_at >= today_start,
            Detection.severity == Severity.CRITICAL,
        )
    ) or 0

    pending_alerts = await db.scalar(
        select(func.count(Alert.id)).where(
            Alert.tenant_id == tid,
            Alert.status == AlertStatus.PENDING,
        )
    ) or 0

    total_cameras = await db.scalar(
        select(func.count(Camera.id)).where(Camera.tenant_id == tid, Camera.is_active == True)
    ) or 0

    active_cameras = await db.scalar(
        select(func.count(Camera.id)).where(
            Camera.tenant_id == tid,
            Camera.is_active == True,
            Camera.status == CameraStatus.ONLINE,
        )
    ) or 0

    active_modules = await db.scalar(
        select(func.count(TenantModule.id)).where(
            TenantModule.tenant_id == tid,
            TenantModule.is_enabled == True,
        )
    ) or 0

    yesterday_start = today_start - timedelta(days=1)
    yesterday_count = await db.scalar(
        select(func.count(Detection.id)).where(
            Detection.tenant_id == tid,
            Detection.detected_at >= yesterday_start,
            Detection.detected_at < today_start,
        )
    ) or 0

    change_pct = 0.0
    if yesterday_count > 0:
        change_pct = ((total_detections_today - yesterday_count) / yesterday_count) * 100

    cameras_online_pct = (active_cameras / total_cameras * 100) if total_cameras > 0 else 0.0

    module_rows = await db.execute(
        select(Detection.module_key, Detection.severity, func.count(Detection.id))
        .where(Detection.tenant_id == tid, Detection.detected_at >= today_start)
        .group_by(Detection.module_key, Detection.severity)
    )
    module_map: dict[str, dict] = {}
    for module_key, severity, count in module_rows.all():
        if module_key not in module_map:
            module_map[module_key] = {"critical": 0, "high": 0, "medium": 0, "low": 0, "total": 0}
        module_map[module_key][severity.value] += count
        module_map[module_key]["total"] += count

    module_stats = [
        ModuleStat(
            module_key=k,
            module_name=k.replace("_", " ").title(),
            total_detections=v["total"],
            critical=v["critical"],
            high=v["high"],
            medium=v["medium"],
            low=v["low"],
        )
        for k, v in module_map.items()
    ]

    return DashboardStats(
        total_detections_today=total_detections_today,
        total_alerts_pending=pending_alerts,
        active_cameras=active_cameras,
        total_cameras=total_cameras,
        active_modules=active_modules,
        critical_events_today=critical_today,
        detections_change_pct=round(change_pct, 1),
        cameras_online_pct=round(cameras_online_pct, 1),
        module_stats=module_stats,
    )


@router.get("/timeseries", response_model=list[TimeSeriesData])
async def timeseries(
    days: int = 7,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    tid = current_user.tenant_id
    since = datetime.now(timezone.utc) - timedelta(days=days)

    rows = await db.execute(
        select(
            func.date_trunc("hour", Detection.detected_at).label("hour"),
            Detection.severity,
            func.count(Detection.id),
        )
        .where(Detection.tenant_id == tid, Detection.detected_at >= since)
        .group_by("hour", Detection.severity)
        .order_by("hour")
    )

    series: dict[str, list[TimeSeriesPoint]] = {}
    for hour, severity, count in rows.all():
        key = severity.value
        if key not in series:
            series[key] = []
        series[key].append(TimeSeriesPoint(timestamp=hour, value=count, label=key))

    return [TimeSeriesData(series_name=k, data=v) for k, v in series.items()]
