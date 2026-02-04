from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, case
from typing import List, Optional
from datetime import datetime, timedelta

from app.core.database import get_db
from app.models.log import Log
from app.schemas.log import Log as LogSchema, LogCreate

router = APIRouter()


# ============ 통계 API (stats 먼저 정의해야 /{log_id}와 충돌 방지) ============

@router.get("/stats/summary")
def get_logs_summary(
    hours: int = Query(24, ge=1, le=168, description="Time range in hours"),
    db: Session = Depends(get_db)
):
    """
    Get dashboard summary statistics.
    """
    time_threshold = datetime.utcnow() - timedelta(hours=hours)

    # 전체 통계
    total_logs = db.query(func.count(Log.id)).filter(Log.timestamp >= time_threshold).scalar()

    # 액션별 통계
    action_stats = db.query(
        Log.action,
        func.count(Log.id).label('count')
    ).filter(Log.timestamp >= time_threshold).group_by(Log.action).all()

    action_dict = {stat.action: stat.count for stat in action_stats}

    # 심각도별 통계
    severity_stats = db.query(
        Log.severity,
        func.count(Log.id).label('count')
    ).filter(Log.timestamp >= time_threshold).group_by(Log.severity).all()

    severity_dict = {stat.severity: stat.count for stat in severity_stats}

    return {
        "time_range_hours": hours,
        "total_logs": total_logs or 0,
        "by_action": {
            "ALLOW": action_dict.get("ALLOW", 0),
            "DENY": action_dict.get("DENY", 0),
            "DROP": action_dict.get("DROP", 0),
            "REJECT": action_dict.get("REJECT", 0),
        },
        "by_severity": {
            "INFO": severity_dict.get("INFO", 0),
            "WARNING": severity_dict.get("WARNING", 0),
            "CRITICAL": severity_dict.get("CRITICAL", 0),
        },
        "blocked_total": action_dict.get("DENY", 0) + action_dict.get("DROP", 0) + action_dict.get("REJECT", 0),
        "allowed_total": action_dict.get("ALLOW", 0),
    }


@router.get("/stats/by-action")
def get_stats_by_action(
    hours: int = Query(24, ge=1, le=168, description="Time range in hours"),
    db: Session = Depends(get_db)
):
    """
    Get log statistics grouped by action.
    """
    time_threshold = datetime.utcnow() - timedelta(hours=hours)

    stats = db.query(
        Log.action,
        func.count(Log.id).label('count')
    ).filter(Log.timestamp >= time_threshold).group_by(Log.action).all()

    return {
        "time_range_hours": hours,
        "data": [{"action": stat.action, "count": stat.count} for stat in stats]
    }


@router.get("/stats/by-severity")
def get_stats_by_severity(
    hours: int = Query(24, ge=1, le=168, description="Time range in hours"),
    db: Session = Depends(get_db)
):
    """
    Get log statistics grouped by severity.
    """
    time_threshold = datetime.utcnow() - timedelta(hours=hours)

    stats = db.query(
        Log.severity,
        func.count(Log.id).label('count')
    ).filter(Log.timestamp >= time_threshold).group_by(Log.severity).all()

    return {
        "time_range_hours": hours,
        "data": [{"severity": stat.severity, "count": stat.count} for stat in stats]
    }


@router.get("/stats/by-protocol")
def get_stats_by_protocol(
    hours: int = Query(24, ge=1, le=168, description="Time range in hours"),
    db: Session = Depends(get_db)
):
    """
    Get log statistics grouped by protocol.
    """
    time_threshold = datetime.utcnow() - timedelta(hours=hours)

    stats = db.query(
        Log.protocol,
        func.count(Log.id).label('count')
    ).filter(Log.timestamp >= time_threshold).group_by(Log.protocol).order_by(func.count(Log.id).desc()).all()

    return {
        "time_range_hours": hours,
        "data": [{"protocol": stat.protocol, "count": stat.count} for stat in stats]
    }


@router.get("/stats/by-ip")
def get_stats_by_ip(
    hours: int = Query(24, ge=1, le=168, description="Time range in hours"),
    limit: int = Query(10, ge=1, le=50, description="Number of top IPs to return"),
    ip_type: str = Query("source", description="IP type: source or destination"),
    db: Session = Depends(get_db)
):
    """
    Get top IP addresses by log count.
    """
    time_threshold = datetime.utcnow() - timedelta(hours=hours)

    if ip_type == "destination":
        ip_column = Log.destination_ip
    else:
        ip_column = Log.source_ip

    stats = db.query(
        ip_column.label('ip'),
        func.count(Log.id).label('count')
    ).filter(Log.timestamp >= time_threshold).group_by(ip_column).order_by(func.count(Log.id).desc()).limit(limit).all()

    return {
        "time_range_hours": hours,
        "ip_type": ip_type,
        "data": [{"ip": stat.ip, "count": stat.count} for stat in stats]
    }


@router.get("/stats/timeline")
def get_stats_timeline(
    hours: int = Query(24, ge=1, le=168, description="Time range in hours"),
    interval: str = Query("hour", description="Interval: hour or day"),
    db: Session = Depends(get_db)
):
    """
    Get log statistics over time (timeline).
    """
    time_threshold = datetime.utcnow() - timedelta(hours=hours)

    # SQLite에서는 strftime 사용
    if interval == "day":
        time_format = func.strftime('%Y-%m-%d', Log.timestamp)
    else:
        time_format = func.strftime('%Y-%m-%d %H:00', Log.timestamp)

    stats = db.query(
        time_format.label('time_bucket'),
        func.count(Log.id).label('total'),
        func.sum(case((Log.action == 'ALLOW', 1), else_=0)).label('allowed'),
        func.sum(case((Log.action.in_(['DENY', 'DROP', 'REJECT']), 1), else_=0)).label('blocked'),
    ).filter(Log.timestamp >= time_threshold).group_by(time_format).order_by(time_format).all()

    return {
        "time_range_hours": hours,
        "interval": interval,
        "data": [
            {
                "time": stat.time_bucket,
                "total": stat.total,
                "allowed": stat.allowed or 0,
                "blocked": stat.blocked or 0,
            }
            for stat in stats
        ]
    }


# ============ 기본 CRUD API ============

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


@router.delete("/{log_id}", status_code=204)
def delete_log(
    log_id: int,
    db: Session = Depends(get_db)
):
    """
    Delete a specific log by ID.
    """
    log = db.query(Log).filter(Log.id == log_id).first()
    if not log:
        raise HTTPException(status_code=404, detail="Log not found")

    db.delete(log)
    db.commit()
    return None
