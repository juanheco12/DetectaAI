"""Seed default AI modules into the database on first startup."""
from sqlalchemy import select
from app.core.database import AsyncSessionLocal
from app.models.ai_module import AIModule
import logging

logger = logging.getLogger(__name__)

DEFAULT_MODULES = [
    {
        "key": "body_biomechanics",
        "name": "Body & Biomechanics",
        "description": "Skeleton tracking, posture analysis, fall detection and fatigue monitoring using MediaPipe Pose.",
        "category": "health_safety",
        "icon": "human",
        "color": "#6366f1",
        "capabilities": ["skeleton_tracking", "fall_detection", "posture_analysis", "fatigue_detection"],
        "min_plan": "starter",
        "requires_gpu": False,
    },
    {
        "key": "security_surveillance",
        "name": "Security & Surveillance",
        "description": "Weapon detection, violence recognition, zone intrusion and suspicious behavior analysis.",
        "category": "security",
        "icon": "shield",
        "color": "#ef4444",
        "capabilities": ["weapon_detection", "violence_detection", "intrusion_detection", "behavior_anomaly"],
        "min_plan": "professional",
        "requires_gpu": True,
    },
    {
        "key": "industrial_safety",
        "name": "Industrial Safety",
        "description": "PPE compliance (helmet, vest), machinery proximity alerts and ergonomic risk detection.",
        "category": "industrial",
        "icon": "hard-hat",
        "color": "#f59e0b",
        "capabilities": ["ppe_detection", "machinery_proximity", "ergonomic_risk", "accident_detection"],
        "min_plan": "professional",
        "requires_gpu": True,
    },
    {
        "key": "urban_detection",
        "name": "Urban & Cadastral Detection",
        "description": "Satellite/drone image analysis for construction changes, land invasions and urban heatmaps.",
        "category": "urban",
        "icon": "map",
        "color": "#10b981",
        "capabilities": ["construction_detection", "land_invasion", "urban_heatmap", "historical_comparison"],
        "min_plan": "enterprise",
        "requires_gpu": True,
    },
    {
        "key": "fatigue_drowsiness",
        "name": "Fatigue & Drowsiness",
        "description": "Real-time drowsiness detection using EAR ratio, PERCLOS metric and head nodding analysis.",
        "category": "health_safety",
        "icon": "eye-off",
        "color": "#8b5cf6",
        "capabilities": ["eyes_closed_detection", "yawn_detection", "head_nodding", "distraction_detection"],
        "min_plan": "starter",
        "requires_gpu": False,
    },
    {
        "key": "behavior_analysis",
        "name": "Behavior Analysis",
        "description": "Stress detection, micro-expression analysis, abnormal movement patterns and gestural intelligence.",
        "category": "behavioral",
        "icon": "activity",
        "color": "#ec4899",
        "capabilities": ["stress_detection", "micro_expressions", "movement_patterns", "gesture_analysis"],
        "min_plan": "enterprise",
        "requires_gpu": True,
    },
]


async def seed_default_modules():
    async with AsyncSessionLocal() as db:
        for mod_data in DEFAULT_MODULES:
            result = await db.execute(select(AIModule).where(AIModule.key == mod_data["key"]))
            if not result.scalar_one_or_none():
                db.add(AIModule(**mod_data))
                logger.info(f"Seeded module: {mod_data['key']}")
        await db.commit()
