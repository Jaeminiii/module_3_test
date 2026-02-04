from pydantic import BaseModel, Field, field_validator
from datetime import datetime
from typing import Optional, Dict, Any


class AlertSettingBase(BaseModel):
    """Base schema for alert setting."""
    name: str = Field(..., max_length=200)
    description: Optional[str] = None
    conditions: Dict[str, Any] = Field(..., description="JSON conditions for triggering alerts")
    alert_type: str = Field(..., max_length=50)
    destination: str = Field(..., max_length=255)
    priority: str = Field(default="medium", max_length=20)
    is_enabled: bool = True
    cooldown_minutes: int = Field(default=5, ge=0)

    @field_validator("alert_type")
    @classmethod
    def validate_alert_type(cls, v: str) -> str:
        """Validate alert_type is one of the allowed values."""
        allowed = ["email", "slack", "webhook", "sms"]
        if v.lower() not in allowed:
            raise ValueError(f"Alert type must be one of: {', '.join(allowed)}")
        return v.lower()

    @field_validator("priority")
    @classmethod
    def validate_priority(cls, v: str) -> str:
        """Validate priority is one of the allowed values."""
        allowed = ["low", "medium", "high", "critical"]
        if v.lower() not in allowed:
            raise ValueError(f"Priority must be one of: {', '.join(allowed)}")
        return v.lower()


class AlertSettingCreate(AlertSettingBase):
    """Schema for creating a new alert setting."""
    created_by: Optional[int] = None


class AlertSettingUpdate(BaseModel):
    """Schema for updating an alert setting."""
    name: Optional[str] = Field(None, max_length=200)
    description: Optional[str] = None
    conditions: Optional[Dict[str, Any]] = None
    alert_type: Optional[str] = None
    destination: Optional[str] = None
    priority: Optional[str] = None
    is_enabled: Optional[bool] = None
    cooldown_minutes: Optional[int] = Field(None, ge=0)

    @field_validator("alert_type")
    @classmethod
    def validate_alert_type(cls, v: Optional[str]) -> Optional[str]:
        """Validate alert_type if provided."""
        if v is not None:
            allowed = ["email", "slack", "webhook", "sms"]
            if v.lower() not in allowed:
                raise ValueError(f"Alert type must be one of: {', '.join(allowed)}")
            return v.lower()
        return v

    @field_validator("priority")
    @classmethod
    def validate_priority(cls, v: Optional[str]) -> Optional[str]:
        """Validate priority if provided."""
        if v is not None:
            allowed = ["low", "medium", "high", "critical"]
            if v.lower() not in allowed:
                raise ValueError(f"Priority must be one of: {', '.join(allowed)}")
            return v.lower()
        return v


class AlertSetting(AlertSettingBase):
    """Schema for alert setting response."""
    id: int
    last_triggered: Optional[datetime]
    trigger_count: int
    created_at: datetime
    updated_at: datetime
    created_by: Optional[int]

    class Config:
        from_attributes = True
