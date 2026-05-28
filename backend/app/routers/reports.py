from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.core.deps import get_current_user, require_manager
from app.models.user import User
from app.models.report import Report
from app.schemas.report import ReportCreate, ReportResponse
from app.workers.tasks import generate_report_task

router = APIRouter(prefix="/reports", tags=["Reports"])


@router.get("/", response_model=list[ReportResponse])
async def list_reports(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Report)
        .where(Report.tenant_id == current_user.tenant_id)
        .order_by(Report.created_at.desc())
    )
    return result.scalars().all()


@router.post("/", response_model=ReportResponse, status_code=201)
async def create_report(
    payload: ReportCreate,
    current_user: User = Depends(require_manager),
    db: AsyncSession = Depends(get_db),
):
    report = Report(
        tenant_id=current_user.tenant_id,
        created_by=current_user.id,
        **payload.model_dump(),
    )
    db.add(report)
    await db.commit()
    await db.refresh(report)

    generate_report_task.delay(str(report.id))
    return report


@router.get("/{report_id}", response_model=ReportResponse)
async def get_report(
    report_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Report).where(Report.id == report_id, Report.tenant_id == current_user.tenant_id)
    )
    report = result.scalar_one_or_none()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    return report
