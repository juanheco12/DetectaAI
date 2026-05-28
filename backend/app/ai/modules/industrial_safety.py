"""
Industrial Safety module.
Production: YOLOv8 PPE detection (helmet, vest, gloves) + proximity calculation.
"""
import random
import numpy as np
from app.ai.modules.base import BaseAIModule, DetectionResult


class IndustrialSafetyModule(BaseAIModule):
    MODULE_KEY = "industrial_safety"
    NAME = "Industrial Safety"

    EVENTS = [
        ("no_helmet", "No Helmet Detected", "critical"),
        ("no_vest", "No Safety Vest Detected", "high"),
        ("machinery_proximity", "Dangerous Proximity to Machinery", "critical"),
        ("ergonomic_risk", "Ergonomic Risk – Heavy Lifting", "medium"),
        ("fall_industrial", "Worker Fall Detected", "critical"),
        ("unsafe_practice", "Unsafe Work Practice", "high"),
        ("ppe_compliant", "PPE Compliant", "low"),
    ]

    def load(self):
        # Production:
        # self.ppe_model = YOLO("models/ppe_safety_v8.pt")
        self._loaded = True

    def process_frame(self, frame: np.ndarray) -> list[DetectionResult]:
        if random.random() > 0.3:
            return []
        event_type, label, severity = random.choice(self.EVENTS)
        return [
            DetectionResult(
                event_type=event_type,
                label=label,
                confidence=round(random.uniform(0.75, 0.99), 3),
                severity=severity,
                bounding_boxes=[{
                    "x1": random.randint(0, 300), "y1": random.randint(0, 200),
                    "x2": random.randint(300, 600), "y2": random.randint(200, 480),
                    "class": event_type,
                }],
                metadata={
                    "worker_id": f"W{random.randint(100, 999)}",
                    "zone": f"Zone-{random.randint(1, 5)}",
                    "distance_to_hazard_m": round(random.uniform(0.5, 5.0), 2),
                },
            )
        ]
