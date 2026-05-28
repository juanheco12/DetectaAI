import uuid
from datetime import datetime, timezone
from sqlalchemy import String, Boolean, DateTime, ForeignKey, Text, Enum as SAEnum, Float
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
import enum
from app.core.database import Base


class CameraStatus(str, enum.Enum):
    ONLINE = "online"
    OFFLINE = "offline"
    PROCESSING = "processing"
    ERROR = "error"


class CameraType(str, enum.Enum):
    WEBCAM = "webcam"
    IP_CAMERA = "ip_camera"
    RTSP = "rtsp"
    DRONE = "drone"
    CCTV = "cctv"
    SATELLITE = "satellite"


class Camera(Base):
    __tablename__ = "cameras"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tenant_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("tenants.id"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    camera_type: Mapped[CameraType] = mapped_column(SAEnum(CameraType), default=CameraType.IP_CAMERA)
    stream_url: Mapped[str | None] = mapped_column(Text)
    location: Mapped[str | None] = mapped_column(String(500))
    latitude: Mapped[float | None] = mapped_column(Float)
    longitude: Mapped[float | None] = mapped_column(Float)
    status: Mapped[CameraStatus] = mapped_column(SAEnum(CameraStatus), default=CameraStatus.OFFLINE)
    thumbnail_url: Mapped[str | None] = mapped_column(Text)
    fps: Mapped[int | None] = mapped_column(default=30)
    resolution: Mapped[str | None] = mapped_column(String(20))
    is_recording: Mapped[bool] = mapped_column(Boolean, default=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    tenant: Mapped["Tenant"] = relationship("Tenant", back_populates="cameras")
    detections: Mapped[list["Detection"]] = relationship("Detection", back_populates="camera", lazy="dynamic")
