"""
Urban & Cadastral Detection module.
Production: Satellite/drone image diff with semantic segmentation (U-Net/DeepLab).
"""
import random
import numpy as np
from app.ai.modules.base import BaseAIModule, DetectionResult


class UrbanDetectionModule(BaseAIModule):
    MODULE_KEY = "urban_detection"
    NAME = "Urban & Cadastral Detection"

    EVENTS = [
        ("new_construction", "New Construction Detected", "high"),
        ("land_invasion", "Land Invasion / Irregular Occupation", "critical"),
        ("demolition_detected", "Demolition Activity Detected", "medium"),
        ("vegetation_loss", "Significant Vegetation Loss", "medium"),
        ("urban_expansion", "Urban Expansion Outside Boundary", "high"),
        ("road_modification", "Unauthorized Road Modification", "medium"),
    ]

    def load(self):
        # Production:
        # self.segmentation_model = load_deeplab_model("models/urban_segmentation.pt")
        self._loaded = True

    def process_frame(self, frame: np.ndarray) -> list[DetectionResult]:
        if random.random() > 0.15:
            return []
        event_type, label, severity = random.choice(self.EVENTS)
        return [
            DetectionResult(
                event_type=event_type,
                label=label,
                confidence=round(random.uniform(0.70, 0.95), 3),
                severity=severity,
                metadata={
                    "area_sqm": round(random.uniform(50, 2000), 1),
                    "coordinates": {
                        "lat": round(4.6 + random.uniform(-0.1, 0.1), 6),
                        "lng": round(-74.1 + random.uniform(-0.1, 0.1), 6),
                    },
                    "change_pct": round(random.uniform(5, 45), 1),
                },
            )
        ]
