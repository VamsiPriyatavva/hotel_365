from typing import List, Optional

from sqlalchemy.orm import Session

from app.models.user import PasswordResetToken, User


class UserRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, user_id: str) -> Optional[User]:
        return self.db.get(User, user_id)

    def get_active_by_id(self, user_id: str) -> Optional[User]:
        return (
            self.db.query(User)
            .filter(User.id == user_id, User.is_active.is_(True))
            .first()
        )

    def get_by_email(self, email: str) -> Optional[User]:
        return self.db.query(User).filter(User.email == email.strip().lower()).first()

    def get_active_by_email(self, email: str) -> Optional[User]:
        return (
            self.db.query(User)
            .filter(User.email == email.strip().lower(), User.is_active.is_(True))
            .first()
        )

    def list_owners(self) -> List[User]:
        return (
            self.db.query(User)
            .filter(User.role.in_(("owner", "admin")))
            .order_by(User.created_at.asc())
            .all()
        )

    def count_owners(self) -> int:
        return self.db.query(User).filter(User.role.in_(("owner", "admin"))).count()

    def add(self, user: User) -> User:
        self.db.add(user)
        return user

    def add_reset_token(self, token: PasswordResetToken) -> PasswordResetToken:
        self.db.add(token)
        return token

    def get_reset_token_by_hash(self, digest: str) -> Optional[PasswordResetToken]:
        return (
            self.db.query(PasswordResetToken)
            .filter(PasswordResetToken.token_hash == digest)
            .first()
        )
