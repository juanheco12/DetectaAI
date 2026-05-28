"""
Body & Biomechanics module.
Production: uses MediaPipe Pose + custom LSTM for fall/fatigue prediction.
Current: stub returning simulated detections for demo purposes.
"""
import random
import numpy as np
from app.ai.modules.base import BaseAIModule, DetectionResult


class BodyBiomechanicsModule(BaseAIModule):
    MODULE_KEY = "body_biomechanics"
    NAME = "Body & Biomechanics"

    EVENTS = [
        ("fall_detected", "Fall Detected", "critical"),
        ("poor_posture", "Poor Posture Detected", "medium"),
        ("fatigue_detected", "Physical Fatigue Detected", "high"),
        ("ergonomic_risk", "Ergonomic Risk Identified", "medium"),
        ("normal_posture", "Normal Posture", "low"),
    ]

    def load(self):
        # Production: load MediaPipe Pose model
        # mp_pose = mp.solutions.pose
        # self.pose = mp_pose.Pose(min_detection_confidence=0.7)
        self._loaded = True

    def process_frame(self, frame: np.ndarray) -> list[DetectionResult]:
        if random.random() > 0.3:
            return []
        event_type, label, severity = random.choice(self.EVENTS)
        return [
            DetectionResult(
                event_type=event_type,
                label=label,
                confidence=round(random.uniform(0.70, 0.98), 3),
                severity=severity,
                keypoints=self._mock_keypoints(),
                metadata={"joint_angles": {"spine": random.randint(15, 45)}},
            )
        ]

    def _mock_keypoints(self) -> dict:
        joints = ["nose", "left_shoulder", "right_shoulder", "left_elbow",
                  "right_elbow", "left_wrist", "right_wrist", "left_hip",
                  "right_hip", "left_knee", "right_knee", "left_ankle", "right_ankle"]
        return {j: {"x": round(random.random(), 3), "y": round(random.random(), 3), "z": 0.0} for j in joints}
