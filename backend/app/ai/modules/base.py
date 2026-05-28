from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any
import numpy as np


@dataclass
class DetectionResult:
    event_type: str
    label: str
    confidence: float
    severity: str  # low | medium | high | critical
    bounding_boxes: list[dict] = field(default_factory=list)
    keypoints: dict = field(default_factory=dict)
    metadata: dict = field(default_factory=dict)


class BaseAIModule(ABC):
    MODULE_KEY: str = ""
    NAME: str = ""
    REQUIRES_GPU: bool = False

    def __init__(self, config: dict | None = None):
        self.config = config or {}
        self.confidence_threshold = self.config.get("confidence_threshold", 0.65)
        self._loaded = False

    def load(self):
        """Load model weights — called once at worker startup."""
        self._loaded = True

    @abstractmethod
    def process_frame(self, frame: np.ndarray) -> list[DetectionResult]:
        """Process a single BGR frame and return detections."""
        ...

    def process_batch(self, frames: list[np.ndarray]) -> list[list[DetectionResult]]:
        return [self.process_frame(f) for f in frames]
