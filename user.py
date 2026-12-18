from dataclasses import dataclass, field
from datetime import datetime
from typing import Optional

@dataclass
class User:
    """
    User entity model schema for authentication and ownership.
    """
    id: Optional[int] = None
    email: str = ""
    password_hash: str = ""
    full_name: str = ""
    github_username: Optional[str] = None
    linkedin_url: Optional[str] = None
    created_at: datetime = field(default_factory=datetime.utcnow)
    updated_at: datetime = field(default_factory=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "email": self.email,
            "full_name": self.full_name,
            "github_username": self.github_username,
            "linkedin_url": self.linkedin_url,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
