import uuid
from sqlalchemy.orm import Session
from app.models.core import AuditLog


def write_audit_log(
    db: Session,
    action: str,
    resource_type: str,
    actor_id: uuid.UUID | None = None,
    case_id: uuid.UUID | None = None,
    resource_id: str | None = None,
) -> AuditLog:
    entry = AuditLog(
        actor_id=actor_id,
        case_id=case_id,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry
