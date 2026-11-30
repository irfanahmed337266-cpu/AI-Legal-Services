import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import create_access_token, hash_password, verify_password
from app.models.core import User, UserRole
from app.routers.deps import get_current_user
from app.services.audit import write_audit_log

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    phone: str | None = Field(default=None, max_length=30)
    password: str = Field(min_length=8, max_length=128)
    preferred_language: str = Field(default="ur", pattern="^(ur|en|roman_ur)$")


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    roles: list[str]


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_client(payload: RegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == payload.email.lower()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered",
        )

    user = User(
        full_name=payload.full_name,
        email=payload.email.lower(),
        phone=payload.phone,
        password_hash=hash_password(payload.password),
        preferred_language=payload.preferred_language,
    )
    db.add(user)
    db.flush()

    role = UserRole(user_id=user.id, role="client")
    db.add(role)
    db.commit()
    db.refresh(user)

    write_audit_log(
        db=db,
        action="USER_REGISTERED",
        resource_type="user",
        actor_id=user.id,
        resource_id=str(user.id),
    )

    return {
        "id": str(user.id),
        "full_name": user.full_name,
        "email": user.email,
        "preferred_language": user.preferred_language,
        "roles": ["client"],
    }


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email.lower()).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive",
        )

    roles = [r.role for r in user.roles]
    token = create_access_token(user_id=user.id, roles=roles)

    write_audit_log(
        db=db,
        action="USER_LOGIN",
        resource_type="user",
        actor_id=user.id,
        resource_id=str(user.id),
    )

    return TokenResponse(access_token=token, roles=roles)


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    return {
        "id": str(current_user.id),
        "full_name": current_user.full_name,
        "email": current_user.email,
        "preferred_language": current_user.preferred_language,
        "roles": [r.role for r in current_user.roles],
    }
