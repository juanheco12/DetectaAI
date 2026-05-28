from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.core.deps import get_current_user, require_manager
from app.models.user import User
from app.models.ai_module import AIModule, TenantModule
from app.schemas.module import ModuleResponse, TenantModuleResponse, ModuleToggle

router = APIRouter(prefix="/modules", tags=["AI Modules"])


@router.get("/available", response_model=list[ModuleResponse])
async def list_available_modules(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(AIModule).where(AIModule.is_available == True))
    return result.scalars().all()


@router.get("/tenant", response_model=list[TenantModuleResponse])
async def list_tenant_modules(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(TenantModule)
        .where(TenantModule.tenant_id == current_user.tenant_id)
        .join(AIModule)
    )
    return result.scalars().all()


@router.post("/{module_key}/toggle")
async def toggle_module(
    module_key: str,
    payload: ModuleToggle,
    current_user: User = Depends(require_manager),
    db: AsyncSession = Depends(get_db),
):
    module_result = await db.execute(select(AIModule).where(AIModule.key == module_key))
    module = module_result.scalar_one_or_none()
    if not module:
        raise HTTPException(status_code=404, detail="Module not found")

    tm_result = await db.execute(
        select(TenantModule).where(
            TenantModule.tenant_id == current_user.tenant_id,
            TenantModule.module_id == module.id,
        )
    )
    tenant_module = tm_result.scalar_one_or_none()

    if tenant_module:
        tenant_module.is_enabled = payload.is_enabled
        if payload.config:
            tenant_module.config = payload.config
    else:
        tenant_module = TenantModule(
            tenant_id=current_user.tenant_id,
            module_id=module.id,
            is_enabled=payload.is_enabled,
            config=payload.config,
        )
        db.add(tenant_module)

    await db.commit()
    return {"module_key": module_key, "is_enabled": payload.is_enabled}
