import numpy as np
import pytest
from app.ai.modules.body_biomechanics import BodyBiomechanicsModule
from app.ai.modules.security_surveillance import SecuritySurveillanceModule
from app.ai.modules.industrial_safety import IndustrialSafetyModule
from app.ai.modules.fatigue_drowsiness import FatigueDrowsinessModule
from app.ai.modules.behavior_analysis import BehaviorAnalysisModule
from app.ai.pipeline import AIPipeline


def make_frame():
    return np.zeros((480, 640, 3), dtype=np.uint8)


def test_body_biomechanics_module():
    mod = BodyBiomechanicsModule()
    mod.load()
    results = []
    for _ in range(20):
        results.extend(mod.process_frame(make_frame()))
    assert isinstance(results, list)
    for r in results:
        assert r.confidence >= 0
        assert r.severity in ("low", "medium", "high", "critical")


def test_security_module():
    mod = SecuritySurveillanceModule()
    mod.load()
    results = mod.process_frame(make_frame())
    assert isinstance(results, list)


def test_industrial_module():
    mod = IndustrialSafetyModule()
    mod.load()
    results = mod.process_frame(make_frame())
    assert isinstance(results, list)


def test_fatigue_module():
    mod = FatigueDrowsinessModule()
    mod.load()
    results = mod.process_frame(make_frame())
    assert isinstance(results, list)


def test_behavior_module():
    mod = BehaviorAnalysisModule()
    mod.load()
    results = mod.process_frame(make_frame())
    assert isinstance(results, list)


def test_pipeline_multi_module():
    pipeline = AIPipeline()
    frame = make_frame()
    keys = ["body_biomechanics", "fatigue_drowsiness", "behavior_analysis"]
    results = pipeline.process_frame(frame, keys)
    assert isinstance(results, dict)
    for key, dets in results.items():
        assert key in keys
        for d in dets:
            assert 0 <= d.confidence <= 1
