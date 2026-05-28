"""
Fatigue & Drowsiness module.
Production: MediaPipe Face Mesh + EAR (Eye Aspect Ratio) algorithm + PERCLOS metric.
"""
import random
import numpy as np
from app.ai.modules.base import BaseAIModule, DetectionResult


class FatigueDrowsinessModule(BaseAIModule):
    MODULE_KEY = "fatigue_drowsiness"
    NAME = "Fatigue & Drowsiness"

    EVENTS = [
        ("eyes_closed", "Eyes Closed – Drowsiness Risk", "critical"),
        ("yawning_detected", "Yawning Detected", "high"),
        ("head_nodding", "Head Nodding – Microsleep Risk", "critical"),
        ("distraction_detected", "Driver Distraction Detected", "high"),
        ("attention_loss", "Attention Loss Detected", "medium"),
        ("alert", "Driver Alert", "low"),
    ]

    def load(self):
        # Production:
        # self.face_mesh = mp.solutions.face_mesh.FaceMesh(...)
        # self.ear_threshold = 0.25
        # self.perclos_window = deque(maxlen=300)
        self._loaded = True

    def process_frame(self, frame: np.ndarray) -> list[DetectionResult]:
        if random.random() > 0.2:
            return []
        event_type, label, severity = random.choice(self.EVENTS)
        ear = round(random.uniform(0.15, 0.35), 3)
        return [
            DetectionResult(
                event_type=event_type,
                label=label,
                confidence=round(random.uniform(0.80, 0.99), 3),
                severity=severity,
                keypoints={"left_eye_ear": ear, "right_eye_ear": ear},
                metadata={
                    "ear_ratio": ear,
                    "perclos_pct": round(random.uniform(5, 60), 1),
                    "blink_rate": random.randint(5, 25),
                },
            )
        ]
