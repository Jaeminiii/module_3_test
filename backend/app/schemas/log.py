from pydantic import BaseModel, Field, field_validator
from datetime import datetime
from typing import Optional


class LogBase(BaseModel):
    """Base schema for firewall log."""
    source_ip: str = Field(..., max_length=45)
    source_port: Optional[int] = Field(None, ge=0, le=65535)
    destination_ip: str = Field(..., max_length=45)
    destination_port: Optional[int] = Field(None, ge=0, le=65535)
    protocol: str = Field(..., max_length=10)
    action: str = Field(..., max_length=20)
    packet_size: Optional[int] = Field(None, ge=0)
    rule_name: Optional[str] = Field(None, max_length=100)
    interface: Optional[str] = Field(None, max_length=50)
    message: Optional[str] = None
    severity: str = Field(default="INFO", max_length=20)
    is_reviewed: bool = False

    @field_validator("action")
    @classmethod
    def validate_action(cls, v: str) -> str:
        """Validate action is one of the allowed values."""
        allowed = ["ALLOW", "DENY", "DROP", "REJECT"]
        if v.upper() not in allowed:
            raise ValueError(f"Action must be one of: {', '.join(allowed)}")
        return v.upper()

    @field_validator("severity")
    @classmethod
    def validate_severity(cls, v: str) -> str:
        """Validate severity is one of the allowed values."""
        allowed = ["INFO", "WARNING", "CRITICAL"]
        if v.upper() not in allowed:
            raise ValueError(f"Severity must be one of: {', '.join(allowed)}")
        return v.upper()


class LogCreate(LogBase):
    """Schema for creating a new log."""
    timestamp: Optional[datetime] = None


class LogUpdate(BaseModel):
    """Schema for updating a log."""
    is_reviewed: Optional[bool] = None
    message: Optional[str] = None
    severity: Optional[str] = None

    @field_validator("severity")
    @classmethod
    def validate_severity(cls, v: Optional[str]) -> Optional[str]:
        """Validate severity if provided."""
        if v is not None:
            allowed = ["INFO", "WARNING", "CRITICAL"]
            if v.upper() not in allowed:
                raise ValueError(f"Severity must be one of: {', '.join(allowed)}")
            return v.upper()
        return v


class Log(LogBase):
    """Schema for log response."""
    id: int
    timestamp: datetime
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
