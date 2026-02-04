from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models.user import User
from app.schemas.user import User as UserSchema, UserCreate

router = APIRouter()


@router.get("/", response_model=List[UserSchema])
def get_users(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Maximum number of records to return"),
    role: str = Query(None, description="Filter by role (admin, manager, viewer)"),
    is_active: bool = Query(None, description="Filter by active status"),
    db: Session = Depends(get_db)
):
    """
    Get list of users with optional filtering and pagination.
    """
    query = db.query(User)

    # Apply filters
    if role:
        query = query.filter(User.role == role.lower())
    if is_active is not None:
        query = query.filter(User.is_active == is_active)

    # Order by created_at descending
    query = query.order_by(User.created_at.desc())

    # Apply pagination
    users = query.offset(skip).limit(limit).all()

    return users


@router.post("/", response_model=UserSchema, status_code=201)
def create_user(
    user: UserCreate,
    db: Session = Depends(get_db)
):
    """
    Create a new user.
    """
    # Check if email already exists
    existing_user = db.query(User).filter(User.email == user.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    # Check if username already exists
    existing_username = db.query(User).filter(User.username == user.username).first()
    if existing_username:
        raise HTTPException(status_code=400, detail="Username already taken")

    # Create user instance (password hashing will be implemented in Feature 2-1)
    db_user = User(
        email=user.email,
        username=user.username,
        hashed_password=f"hashed_{user.password}",  # Placeholder - will be replaced with bcrypt
        full_name=user.full_name,
        phone=user.phone,
        role=user.role,
        is_active=user.is_active
    )

    db.add(db_user)
    db.commit()
    db.refresh(db_user)

    return db_user


@router.get("/{user_id}", response_model=UserSchema)
def get_user(
    user_id: int,
    db: Session = Depends(get_db)
):
    """
    Get a specific user by ID.
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user
