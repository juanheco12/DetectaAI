"""
Central AI Pipeline — routes frames to all enabled modules and emits detections.
"""
import asyncio
import logging
from typing import Callable
from app.ai.modules.base import BaseAIModule, DetectionResult
from app.ai.modules.body_biomechanics import BodyBiomechanicsModule
from app.ai.modules.security_surveillance import SecuritySurveillanceModule
from app.ai.modules.industrial_safety import IndustrialSafetyModule
from app.ai.modules.urban_detection import UrbanDetectionModule
from app.ai.modules.fatigue_drowsiness import FatigueDrowsinessModule
from app.ai.modules.behavior_analysis import BehaviorAnalysisModule

logger = logging.getLogger(__name__)

AVAILABLE_MODULES: dict[str, type[BaseAIModule]] = {
    "body_biomechanics": BodyBiomechanicsModule,
    "security_surveillance": SecuritySurveillanceModule,
    "industrial_safety": IndustrialSafetyModule,
    "urban_detection": UrbanDetectionModule,
    "fatigue_drowsiness": FatigueDrowsinessModule,
    "behavior_analysis": BehaviorAnalysisModule,
}


class AIPipeline:
    def __init__(self):
        self._instances: dict[str, BaseAIModule] = {}

    def enable_module(self, key: str, config: dict | None = None) -> None:
        if key not in AVAILABLE_MODULES:
            raise ValueError(f"Unknown module: {key}")
        cls = AVAILABLE_MODULES[key]
        instance = cls(config)
        instance.load()
        self._instances[key] = instance
        logger.info(f"AI module enabled: {key}")

    def disable_module(self, key: str) -> None:
        self._instances.pop(key, None)

    def process_frame(self, frame, enabled_keys: list[str]) -> dict[str, list[DetectionResult]]:
        results = {}
        for key in enabled_keys:
            if key not in self._instances:
                self.enable_module(key)
            try:
                detections = self._instances[key].process_frame(frame)
                if detections:
                    results[key] = detections
            except Exception as exc:
                logger.error(f"Module {key} error: {exc}")
        return results


pipeline = AIPipeline()
