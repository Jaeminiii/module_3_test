from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from app.core.database import get_db
from app.models.log import Log
from app.schemas.log import Log as LogSchema, LogCreate

router = APIRouter()


@router.get("/", response_model=List[LogSchema])
def get_logs(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Maximum number of records to return"),
    action: str = Query(None, description="Filter by action (ALLOW, DENY, DROP, REJECT)"),
    severity: str = Query(None, description="Filter by severity (INFO, WARNING, CRITICAL)"),
    source_ip: str = Query(None, description="Filter by source IP"),
    destination_ip: str = Query(None, description="Filter by destination IP"),
    db: Session = Depends(get_db)
):
    """
    Get list of firewall logs with optional filtering and pagination.
    """
    query = db.query(Log)

    # Apply filters
    if action:
        query = query.filter(Log.action == action.upper())
    if severity:
        query = query.filter(Log.severity == severity.upper())
    if source_ip:
        query = query.filter(Log.source_ip == source_ip)
    if destination_ip:
        query = query.filter(Log.destination_ip == destination_ip)

    # Order by timestamp descending (most recent first)
    query = query.order_by(Log.timestamp.desc())

    # Apply pagination
    logs = query.offset(skip).limit(limit).all()

    return logs


@router.post("/", response_model=LogSchema, status_code=201)
def create_log(
    log: LogCreate,
    db: Session = Depends(get_db)
):
    """
    Create a new firewall log entry.
    """
    # Create log instance
    db_log = Log(
        timestamp=log.timestamp or datetime.utcnow(),
        source_ip=log.source_ip,
        source_port=log.source_port,
        destination_ip=log.destination_ip,
        destination_port=log.destination_port,
        protocol=log.protocol,
        action=log.action,
        packet_size=log.packet_size,
        rule_name=log.rule_name,
        interface=log.interface,
        message=log.message,
        severity=log.severity,
        is_reviewed=log.is_reviewed
    )

    db.add(db_log)
    db.commit()
    db.refresh(db_log)

    return db_log


@router.get("/{log_id}", response_model=LogSchema)
def get_log(
    log_id: int,
    db: Session = Depends(get_db)
):
    """
    Get a specific log by ID.
    """
    log = db.query(Log).filter(Log.id == log_id).first()
    if not log:
        raise HTTPException(status_code=404, detail="Log not found")
    return log
