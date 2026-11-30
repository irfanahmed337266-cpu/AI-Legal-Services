from datetime import datetime, timezone
import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.core import Case, CaseMilestone, GeneratedDocument, User
from app.routers.deps import get_current_user, require_role
from app.services.audit import write_audit_log

router = APIRouter(prefix="/api/v1/workflow", tags=["workflow"])


class ChecklistUpdateRequest(BaseModel):
    verified_items: list[str] = Field(default_factory=list)
    notes: str | None = None


class FilingStatusRequest(BaseModel):
    court_or_forum: str = Field(min_length=3, max_length=255)
    diary_or_case_ref: str | None = Field(default=None, max_length=120)
    filing_notes: str | None = None


class MilestoneCreateRequest(BaseModel):
    title: str = Field(min_length=2, max_length=160)
    next_date: str | None = Field(default=None, max_length=30)
    notes: str | None = None


def _ensure_case_access(case_obj: Case, current_user: User) -> None:
    roles = {r.role for r in current_user.roles}
    if case_obj.client_id != current_user.id and "lawyer" not in roles and "admin" not in roles:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")


@router.get("/cases/{case_id}/state")
def get_case_workflow_state(
    case_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    case_obj = db.query(Case).filter(Case.id == case_id).first()
    if not case_obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")

    _ensure_case_access(case_obj, current_user)

    latest_doc = (
        db.query(GeneratedDocument)
        .filter(GeneratedDocument.case_id == case_id)
        .order_by(GeneratedDocument.version.desc())
        .first()
    )

    approved_doc = (
        db.query(GeneratedDocument)
        .filter(GeneratedDocument.case_id == case_id, GeneratedDocument.status == "APPROVED")
        .order_by(GeneratedDocument.version.desc())
        .first()
    )

    return {
        "case_id": str(case_obj.id),
        "case_number": case_obj.case_number,
        "case_type": case_obj.case_type,
        "case_status": case_obj.status,
        "latest_draft": {
            "draft_id": str(latest_doc.id),
            "version": latest_doc.version,
            "status": latest_doc.status,
        } if latest_doc else None,
        "approved_draft": {
            "draft_id": str(approved_doc.id),
            "version": approved_doc.version,
            "approved_at": approved_doc.approved_at.isoformat() if approved_doc.approved_at else None,
        } if approved_doc else None,
        "can_mark_ready_or_filed": approved_doc is not None,
    }


@router.get("/cases/{case_id}/milestones")
def list_case_milestones(
    case_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    case_obj = db.query(Case).filter(Case.id == case_id).first()
    if not case_obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")

    _ensure_case_access(case_obj, current_user)

    items = (
        db.query(CaseMilestone)
        .filter(CaseMilestone.case_id == case_id)
        .order_by(CaseMilestone.created_at.asc())
        .all()
    )
    return [
        {
            "id": str(m.id),
            "case_id": str(m.case_id),
            "title": m.title,
            "next_date": m.next_date,
            "notes": m.notes,
            "created_at": m.created_at.isoformat() if m.created_at else None,
        }
        for m in items
    ]


@router.post("/cases/{case_id}/milestones", status_code=status.HTTP_201_CREATED)
def create_case_milestone(
    case_id: uuid.UUID,
    payload: MilestoneCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    case_obj = db.query(Case).filter(Case.id == case_id).first()
    if not case_obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")

    _ensure_case_access(case_obj, current_user)

    milestone = CaseMilestone(
        case_id=case_obj.id,
        title=payload.title.strip(),
        next_date=payload.next_date.strip() if payload.next_date else None,
        notes=payload.notes.strip() if payload.notes else None,
        created_by_user_id=current_user.id,
    )
    db.add(milestone)
    db.commit()
    db.refresh(milestone)

    write_audit_log(
        db=db,
        action="MILESTONE_ADDED",
        resource_type="case",
        actor_id=current_user.id,
        case_id=case_obj.id,
        resource_id=str(milestone.id),
    )

    return {
        "id": str(milestone.id),
        "case_id": str(milestone.case_id),
        "title": milestone.title,
        "next_date": milestone.next_date,
        "notes": milestone.notes,
        "created_at": milestone.created_at.isoformat() if milestone.created_at else None,
    }


@router.post("/cases/{case_id}/checklist")
def record_checklist_progress(
    case_id: uuid.UUID,
    payload: ChecklistUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    case_obj = db.query(Case).filter(Case.id == case_id).first()
    if not case_obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")

    _ensure_case_access(case_obj, current_user)

    write_audit_log(
        db=db,
        action="CHECKLIST_UPDATED",
        resource_type="case",
        actor_id=current_user.id,
        case_id=case_obj.id,
        resource_id=str(case_obj.id),
    )

    return {
        "case_id": str(case_obj.id),
        "verified_count": len(payload.verified_items),
        "verified_items": payload.verified_items,
        "notes": payload.notes,
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }


@router.post("/cases/{case_id}/mark-ready-for-filing")
def mark_ready_for_filing(
    case_id: uuid.UUID,
    db: Session = Depends(get_db),
    lawyer_user: User = Depends(require_role("lawyer")),
):
    case_obj = db.query(Case).filter(Case.id == case_id).first()
    if not case_obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")

    approved_doc = (
        db.query(GeneratedDocument)
        .filter(GeneratedDocument.case_id == case_id, GeneratedDocument.status == "APPROVED")
        .order_by(GeneratedDocument.version.desc())
        .first()
    )
    if not approved_doc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot mark ready for filing until at least one draft is APPROVED by a lawyer",
        )

    case_obj.status = "READY_FOR_FILING"
    db.commit()

    write_audit_log(
        db=db,
        action="CASE_MARKED_READY_FOR_FILING",
        resource_type="case",
        actor_id=lawyer_user.id,
        case_id=case_obj.id,
        resource_id=str(approved_doc.id),
    )

    return {
        "case_id": str(case_obj.id),
        "case_status": case_obj.status,
        "approved_draft_id": str(approved_doc.id),
        "approved_version": approved_doc.version,
    }


@router.post("/cases/{case_id}/mark-filed")
def mark_case_filed(
    case_id: uuid.UUID,
    payload: FilingStatusRequest,
    db: Session = Depends(get_db),
    lawyer_user: User = Depends(require_role("lawyer")),
):
    case_obj = db.query(Case).filter(Case.id == case_id).first()
    if not case_obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")

    approved_doc = (
        db.query(GeneratedDocument)
        .filter(GeneratedDocument.case_id == case_id, GeneratedDocument.status == "APPROVED")
        .order_by(GeneratedDocument.version.desc())
        .first()
    )
    if not approved_doc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Approved lawyer draft is required before marking case as filed",
        )

    case_obj.court_name = payload.court_or_forum
    case_obj.status = "FILED_TRACKED"
    db.commit()

    write_audit_log(
        db=db,
        action="CASE_MARKED_FILED",
        resource_type="case",
        actor_id=lawyer_user.id,
        case_id=case_obj.id,
        resource_id=payload.diary_or_case_ref or str(case_obj.id),
    )

    return {
        "case_id": str(case_obj.id),
        "case_status": case_obj.status,
        "court_or_forum": payload.court_or_forum,
        "diary_or_case_ref": payload.diary_or_case_ref,
        "filed_recorded_at": datetime.now(timezone.utc).isoformat(),
    }
