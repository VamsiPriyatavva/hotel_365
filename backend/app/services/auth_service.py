from datetime import timedelta

import jwt
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    generate_reset_token,
    hash_password,
    hash_reset_token,
    verify_password,
)
from app.models.user import PasswordResetToken, User
from app.repositories.audit_repo import AuditRepository
from app.repositories.user_repo import UserRepository
from app.schemas.auth import AuthResponse, UserOut
from app.utils.datetime_utils import ensure_utc, utc_now
from app.utils.email import send_password_reset_email


def _issue_tokens(user: User) -> AuthResponse:
    return AuthResponse(
        access_token=create_access_token(user.id, user.role, user.email),
        refresh_token=create_refresh_token(user.id),
        user=UserOut.model_validate(user),
    )


def register_user(db: Session, email: str, password: str, full_name: str) -> AuthResponse:
    repo = UserRepository(db)
    clean_email = email.strip().lower()
    if repo.get_by_email(clean_email):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists. Please sign in or reset your password.",
        )

    owner_env = settings.INITIAL_OWNER_EMAIL.strip().lower()
    role = "owner" if owner_env and clean_email == owner_env else "customer"
    user = User(
        email=clean_email,
        password_hash=hash_password(password),
        full_name=full_name.strip(),
        role=role,
        is_active=True,
    )
    repo.add(user)
    db.commit()
    db.refresh(user)
    return _issue_tokens(user)


def login_user(db: Session, email: str, password: str) -> AuthResponse:
    repo = UserRepository(db)
    user = repo.get_by_email(email)
    if not user or not user.is_active or not verify_password(password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="The email or password is not right.",
        )
    return _issue_tokens(user)


def refresh_user_tokens(db: Session, raw_refresh_token: str) -> AuthResponse:
    try:
        decoded = decode_token(raw_refresh_token)
        if decoded.get("type") != "refresh":
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token.")
        user_id = decoded.get("sub")
    except jwt.PyJWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Session expired.")

    user = UserRepository(db).get_active_by_id(str(user_id))
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Account not found.")
    return _issue_tokens(user)


def request_password_reset(db: Session, email: str) -> None:
    repo = UserRepository(db)
    user = repo.get_active_by_email(email)
    if not user:
        return
    raw_token, digest = generate_reset_token()
    expires_at = utc_now() + timedelta(minutes=settings.PASSWORD_RESET_EXPIRE_MINUTES)
    repo.add_reset_token(
        PasswordResetToken(user_id=user.id, token_hash=digest, expires_at=expires_at)
    )
    db.commit()
    reset_url = f"{settings.FRONTEND_URL.rstrip('/')}/reset-password?token={raw_token}"
    send_password_reset_email(user.email, reset_url)


def complete_password_reset(db: Session, token: str, new_password: str) -> None:
    repo = UserRepository(db)
    record = repo.get_reset_token_by_hash(hash_reset_token(token))
    now = utc_now()
    if not record or record.used_at is not None or ensure_utc(record.expires_at) < now:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This link has expired or was already used. Ask for a new one from the sign-in page.",
        )

    user = repo.get_active_by_id(record.user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Account not available.")

    if verify_password(new_password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Choose a password different from the old one.",
        )

    user.password_hash = hash_password(new_password)
    record.used_at = now
    db.commit()


def grant_owner_role(db: Session, actor_id: str, email: str) -> User:
    repo = UserRepository(db)
    user = repo.get_by_email(email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No account exists for that email yet. Ask them to register first.",
        )
    user.role = "owner"
    AuditRepository(db).record(actor_id, "owner.grant", "user", user.id, {"email": user.email})
    db.commit()
    db.refresh(user)
    return user


def revoke_owner_role(db: Session, actor_id: str, user_id: str) -> str:
    if user_id == actor_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot remove your own Admin access.",
        )
    repo = UserRepository(db)
    user = repo.get_by_id(user_id)
    if not user or user.role not in ("owner", "admin"):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Owner account not found.")

    if repo.count_owners() <= 1:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one owner account must remain.",
        )

    user.role = "customer"
    AuditRepository(db).record(actor_id, "owner.revoke", "user", user.id, {"email": user.email})
    db.commit()
    return user.email
