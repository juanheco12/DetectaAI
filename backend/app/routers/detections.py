from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from datetime import datetime
from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.models.detection import Detection, Severity
from app.schemas.detection import DetectionResponse

router = APIRouter(prefix="/detections", tags=["Detections"])


@router.get("/", response_model=list[DetectionResponse])
async def list_detections(
    camera_id: str | None = Query(None),
    module_key: str | None = Query(None),
    severity: Severity | None = Query(None),
    date_from: datetime | None = Query(None),
    date_to: datetime | None = Query(None),
    limit: int = Query(50, le=200),
    offset: int = Query(0),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    conditions = [Detection.tenant_id == current_user.tenant_id]
    if camera_id:
        conditions.append(Detection.camera_id == camera_id)
    if module_key:
        conditions.append(Detection.module_key == module_key)
    if severity:
        conditions.append(Detection.severity == severity)
    if date_from:
        conditions.append(Detection.detected_at >= date_from)
    if date_to:
        conditions.append(Detection.detected_at <= date_to)

    result = await db.execute(
        select(Detection)
        .where(and_(*conditions))
        .order_by(Detection.detected_at.desc())
        .limit(limit)
        .offset(offset)
    )
    return result.scalars().all()


@router.get("/{detection_id}", response_model=DetectionResponse)
async def get_detection(
    detection_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Detection).where(
            Detection.id == detection_id,
            Detection.tenant_id == current_user.tenant_id,
        )
    )
    detection = result.scalar_one_or_none()
    if not detection:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Detection not found")
    return detection
