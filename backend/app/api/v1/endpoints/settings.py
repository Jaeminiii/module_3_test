from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models.alert import AlertSetting
from app.schemas.alert import AlertSetting as AlertSettingSchema, AlertSettingCreate

router = APIRouter()


@router.get("/alerts", response_model=List[AlertSettingSchema])
def get_alert_settings(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Maximum number of records to return"),
    is_enabled: bool = Query(None, description="Filter by enabled status"),
    alert_type: str = Query(None, description="Filter by alert type (email, slack, webhook, sms)"),
    db: Session = Depends(get_db)
):
    """
    Get list of alert settings with optional filtering and pagination.
    """
    query = db.query(AlertSetting)

    # Apply filters
    if is_enabled is not None:
        query = query.filter(AlertSetting.is_enabled == is_enabled)
    if alert_type:
        query = query.filter(AlertSetting.alert_type == alert_type.lower())

    # Order by created_at descending
    query = query.order_by(AlertSetting.created_at.desc())

    # Apply pagination
    alerts = query.offset(skip).limit(limit).all()

    return alerts


@router.post("/alerts", response_model=AlertSettingSchema, status_code=201)
def create_alert_setting(
    alert: AlertSettingCreate,
    db: Session = Depends(get_db)
):
    """
    Create a new alert setting.
    """
    # Create alert setting instance
    db_alert = AlertSetting(
        name=alert.name,
        description=alert.description,
        conditions=alert.conditions,
        alert_type=alert.alert_type,
        destination=alert.destination,
        priority=alert.priority,
        is_enabled=alert.is_enabled,
        cooldown_minutes=alert.cooldown_minutes,
        created_by=alert.created_by
    )

    db.add(db_alert)
    db.commit()
    db.refresh(db_alert)

    return db_alert


@router.get("/alerts/{alert_id}", response_model=AlertSettingSchema)
def get_alert_setting(
    alert_id: int,
    db: Session = Depends(get_db)
):
    """
    Get a specific alert setting by ID.
    """
    alert = db.query(AlertSetting).filter(AlertSetting.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert setting not found")
    return alert
