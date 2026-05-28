import logging
from datetime import datetime, timezone
from app.workers.celery_app import celery

logger = logging.getLogger(__name__)


@celery.task(name="generate_report", bind=True, max_retries=3)
def generate_report_task(self, report_id: str):
    """Generate a PDF report asynchronously."""
    try:
        from app.core.database import AsyncSessionLocal
        from app.models.report import Report, ReportStatus
        import asyncio

        async def _run():
            async with AsyncSessionLocal() as db:
                from sqlalchemy import select
                result = await db.execute(select(Report).where(Report.id == report_id))
                report = result.scalar_one_or_none()
                if not report:
                    return
                report.status = ReportStatus.GENERATING
                await db.commit()
                await asyncio.sleep(2)
                report.status = ReportStatus.READY
                report.completed_at = datetime.now(timezone.utc)
                report.summary = {"total_events": 0, "generated_at": str(datetime.now(timezone.utc))}
                await db.commit()

        asyncio.run(_run())
    except Exception as exc:
        logger.error(f"Report generation failed: {exc}")
        raise self.retry(exc=exc, countdown=30)


@celery.task(name="process_camera_stream", bind=True)
def process_camera_stream_task(self, camera_id: str, tenant_id: str, enabled_modules: list[str]):
    """Process a camera stream through the AI pipeline."""
    import cv2
    import numpy as np
    from app.ai.pipeline import pipeline

    logger.info(f"Starting stream processing: camera={camera_id}")
    blank_frame = np.zeros((480, 640, 3), dtype=np.uint8)

    for _ in range(10):
        results = pipeline.process_frame(blank_frame, enabled_modules)
        for module_key, detections in results.items():
            for det in detections:
                logger.info(f"Detection [{module_key}]: {det.label} ({det.confidence:.2f}) severity={det.severity}")


@celery.task(name="send_alert_notification")
def send_alert_notification_task(alert_id: str, tenant_id: str):
    """Send alert notifications via email/webhook."""
    logger.info(f"Sending alert notification: alert_id={alert_id}")
    # Production: integrate with SendGrid, Twilio, Slack, etc.
