from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import require_owner
from app.database.session import get_db
from app.models.user import User
from app.repositories.audit_repo import AuditRepository
from app.repositories.user_repo import UserRepository
from app.schemas.audit import AuditLogOut
from app.schemas.auth import OwnerGrantRequest, UserOut
from app.services.auth_service import grant_owner_role, revoke_owner_role

router = APIRouter()


@router.get("/owners", response_model=List[UserOut])
def list_owners(db: Session = Depends(get_db)):
    return [UserOut.model_validate(u) for u in UserRepository(db).list_owners()]


@router.post("/owners", response_model=UserOut)
def grant_owner_access(
    payload: OwnerGrantRequest,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    user = grant_owner_role(db, actor.id, payload.email)
    return UserOut.model_validate(user)


@router.delete("/owners/{user_id}")
def revoke_owner_access(
    user_id: str,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
) -> dict:
    email = revoke_owner_role(db, actor.id, user_id)
    return {"revoked": True, "email": email}


@router.get("/audit-logs", response_model=List[AuditLogOut])
def list_audit_logs(db: Session = Depends(get_db)):
    return [AuditLogOut.model_validate(log) for log in AuditRepository(db).list_recent()]
