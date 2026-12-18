from dataclasses import dataclass, field
from datetime import datetime
from typing import Optional, Dict, Any, List

@dataclass
class Portfolio:
    """
    Generated Portfolio model schema representing developer identity,
    projects, skills, ATS score, and published layout config.
    """
    id: Optional[int] = None
    user_id: Optional[int] = None
    slug: str = ""
    title: str = ""
    summary: str = ""
    skills: List[str] = field(default_factory=list)
    projects: List[Dict[str, Any]] = field(default_factory=list)
    experience: List[Dict[str, Any]] = field(default_factory=list)
    ai_score: int = 95
    theme: str = "modern-dark"
    is_published: bool = False
    created_at: datetime = field(default_factory=datetime.utcnow)
    updated_at: datetime = field(default_factory=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "slug": self.slug,
            "title": self.title,
            "summary": self.summary,
            "skills": self.skills,
            "projects": self.projects,
            "experience": self.experience,
            "ai_score": self.ai_score,
            "theme": self.theme,
            "is_published": self.is_published,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
