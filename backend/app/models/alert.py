from sqlalchemy import Column, Integer, String, DateTime, Boolean, Text, JSON
from sqlalchemy.sql import func
from app.core.database import Base


class AlertSetting(Base):
    """Alert setting model for notification rules."""

    __tablename__ = "alert_settings"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    conditions = Column(JSON, nullable=False)  # Flexible JSON structure for conditions
    alert_type = Column(String(50), nullable=False)  # email, slack, webhook, sms
    destination = Column(String(255), nullable=False)  # Alert destination (email, URL, phone)
    priority = Column(String(20), nullable=False, default="medium")  # low, medium, high, critical
    is_enabled = Column(Boolean, default=True, nullable=False)
    cooldown_minutes = Column(Integer, default=5, nullable=False)  # Prevent alert spam
    last_triggered = Column(DateTime, nullable=True)
    trigger_count = Column(Integer, default=0, nullable=False)
    created_at = Column(DateTime, nullable=False, default=func.now())
    updated_at = Column(DateTime, nullable=False, default=func.now(), onupdate=func.now())
    created_by = Column(Integer, nullable=True)  # Optional FK to User

    def __repr__(self):
        return f"<AlertSetting(id={self.id}, name={self.name}, alert_type={self.alert_type}, is_enabled={self.is_enabled})>"
