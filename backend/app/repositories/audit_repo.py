from typing import List, Optional

from sqlalchemy.orm import Session

from app.models.audit import OwnerAuditLog


class AuditRepository:
    def __init__(self, db: Session):
        self.db = db

    def record(
        self,
        actor_id: Optional[str],
        action: str,
        entity_type: str,
        entity_id: str,
        details: Optional[dict] = None,
    ) -> None:
        self.db.add(
            OwnerAuditLog(
                actor_id=actor_id,
                action=action,
                entity_type=entity_type,
                entity_id=entity_id,
                details=details,
            )
        )

    def list_recent(self, limit: int = 100) -> List[OwnerAuditLog]:
        return (
            self.db.query(OwnerAuditLog)
            .order_by(OwnerAuditLog.created_at.desc())
            .limit(limit)
            .all()
        )
