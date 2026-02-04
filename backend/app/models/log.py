from sqlalchemy import Column, Integer, String, DateTime, Boolean, Text, Index
from sqlalchemy.sql import func
from app.core.database import Base


class Log(Base):
    """Firewall log model."""

    __tablename__ = "logs"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, nullable=False, index=True, default=func.now())
    source_ip = Column(String(45), nullable=False, index=True)  # IPv4/IPv6 support
    source_port = Column(Integer, nullable=True)
    destination_ip = Column(String(45), nullable=False, index=True)
    destination_port = Column(Integer, nullable=True)
    protocol = Column(String(10), nullable=False)  # TCP, UDP, ICMP, etc.
    action = Column(String(20), nullable=False, index=True)  # ALLOW, DENY, DROP, REJECT
    packet_size = Column(Integer, nullable=True)
    rule_name = Column(String(100), nullable=True)
    interface = Column(String(50), nullable=True)
    message = Column(Text, nullable=True)
    severity = Column(String(20), nullable=False, default="INFO", index=True)  # INFO, WARNING, CRITICAL
    is_reviewed = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, nullable=False, default=func.now())
    updated_at = Column(DateTime, nullable=False, default=func.now(), onupdate=func.now())

    # Create composite indexes for common queries
    __table_args__ = (
        Index('idx_timestamp_action', 'timestamp', 'action'),
        Index('idx_timestamp_severity', 'timestamp', 'severity'),
        Index('idx_source_dest', 'source_ip', 'destination_ip'),
    )

    def __repr__(self):
        return f"<Log(id={self.id}, timestamp={self.timestamp}, action={self.action}, severity={self.severity})>"
