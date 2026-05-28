"""
Security & Surveillance module.
Production: YOLOv8 weapon detection + violence classification CNN.
"""
import random
import numpy as np
from app.ai.modules.base import BaseAIModule, DetectionResult


class SecuritySurveillanceModule(BaseAIModule):
    MODULE_KEY = "security_surveillance"
    NAME = "Security & Surveillance"

    EVENTS = [
        ("weapon_detected", "Weapon Detected", "critical"),
        ("fight_detected", "Fight/Violence Detected", "critical"),
        ("intrusion_detected", "Zone Intrusion Detected", "high"),
        ("suspicious_behavior", "Suspicious Behavior", "high"),
        ("crowd_anomaly", "Abnormal Crowd Density", "medium"),
        ("loitering", "Loitering Detected", "medium"),
        ("normal", "Normal Activity", "low"),
    ]

    def load(self):
        # Production:
        # self.yolo_model = YOLO("models/weapon_detect_v8.pt")
        # self.violence_model = load_model("models/violence_classifier.h5")
        self._loaded = True

    def process_frame(self, frame: np.ndarray) -> list[DetectionResult]:
        if random.random() > 0.25:
            return []
        event_type, label, severity = random.choice(self.EVENTS)
        h, w = frame.shape[:2] if frame.ndim == 3 else (480, 640)
        x1, y1 = random.randint(0, w // 2), random.randint(0, h // 2)
        x2, y2 = x1 + random.randint(50, w // 3), y1 + random.randint(50, h // 3)
        return [
            DetectionResult(
                event_type=event_type,
                label=label,
                confidence=round(random.uniform(0.72, 0.99), 3),
                severity=severity,
                bounding_boxes=[{"x1": x1, "y1": y1, "x2": x2, "y2": y2, "class": event_type}],
                metadata={"zone": "entry_zone_1", "object_count": random.randint(1, 5)},
            )
        ]
