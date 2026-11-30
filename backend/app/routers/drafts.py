from datetime import datetime, timezone
import json
import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.core import Case, CaseIntake, GeneratedDocument, User
from app.routers.deps import get_current_user, require_role
from app.services.audit import write_audit_log
from app.services.draft_generator import generate_initial_draft

router = APIRouter(prefix="/api/v1/drafts", tags=["drafts"])


class GenerateDraftRequest(BaseModel):
    language: str = Field(default="ur", pattern="^(ur|en)$")


class ReviseDraftRequest(BaseModel):
    revised_text: str = Field(min_length=20)
    lawyer_notes: str | None = None


def _pack_draft_payload(draft_data: dict, lawyer_notes: str | None = None) -> str:
    payload = {
        "title": draft_data.get("title", ""),
        "language": draft_data.get("language", "ur"),
        "generated_at": draft_data.get("generated_at", ""),
        "content_text": draft_data.get("content_text", ""),
        "filing_checklist": draft_data.get("filing_checklist", []),
        "disclaimer": draft_data.get(
            "disclaimer",
            "Unapproved AI draft. Valid only after supervising lawyer review and approval.",
        ),
    }
    if lawyer_notes:
        payload["lawyer_notes"] = lawyer_notes
    return json.dumps(payload, ensure_ascii=False)


def _unpack_draft_payload(raw_text: str) -> dict:
    try:
        parsed = json.loads(raw_text)
        if isinstance(parsed, dict) and "content_text" in parsed:
            return parsed
    except Exception:
        pass
    return {
        "title": "Legal Draft",
        "language": "en",
        "content_text": raw_text or "",
        "filing_checklist": [],
        "disclaimer": "Unapproved AI draft. Valid only after supervising lawyer review and approval.",
    }


@router.post("/cases/{case_id}/generate", status_code=status.HTTP_201_CREATED)
def create_draft_for_case(
    case_id: uuid.UUID,
    payload: GenerateDraftRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    case_obj = db.query(Case).filter(Case.id == case_id).first()
    if not case_obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")

    roles = {r.role for r in current_user.roles}
    if case_obj.client_id != current_user.id and "lawyer" not in roles and "admin" not in roles:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")

    intake = db.query(CaseIntake).filter(CaseIntake.case_id == case_id).first()
    answers = intake.answers_json if intake and intake.answers_json else {}

    latest = (
        db.query(GeneratedDocument)
        .filter(GeneratedDocument.case_id == case_id)
        .order_by(GeneratedDocument.version.desc())
        .first()
    )
    next_version = (latest.version + 1) if latest else 1

    draft_data = generate_initial_draft(case_obj, answers, language=payload.language)

    doc = GeneratedDocument(
        case_id=case_obj.id,
        document_type=case_obj.case_type,
        version=next_version,
        draft_text=_pack_draft_payload(draft_data),
        status="DRAFT",
    )
    db.add(doc)
    case_obj.status = "DRAFT_PENDING_LAWYER_REVIEW"
    db.commit()
    db.refresh(doc)

    write_audit_log(
        db=db,
        action="DRAFT_GENERATED",
        resource_type="generated_document",
        actor_id=current_user.id,
        case_id=case_obj.id,
        resource_id=str(doc.id),
    )

    return {
        "draft_id": str(doc.id),
        "case_id": str(case_obj.id),
        "version": doc.version,
        "status": doc.status,
        "content": _unpack_draft_payload(doc.draft_text),
    }


@router.get("/cases/{case_id}")
def list_case_drafts(
    case_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    case_obj = db.query(Case).filter(Case.id == case_id).first()
    if not case_obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")

    roles = {r.role for r in current_user.roles}
    if case_obj.client_id != current_user.id and "lawyer" not in roles and "admin" not in roles:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")

    docs = (
        db.query(GeneratedDocument)
        .filter(GeneratedDocument.case_id == case_id)
        .order_by(GeneratedDocument.version.desc())
        .all()
    )
    return [
        {
            "draft_id": str(d.id),
            "version": d.version,
            "status": d.status,
            "approved_by_id": str(d.approved_by_id) if d.approved_by_id else None,
            "approved_at": d.approved_at.isoformat() if d.approved_at else None,
            "content": _unpack_draft_payload(d.draft_text),
        }
        for d in docs
    ]


@router.post("/{draft_id}/revise", status_code=status.HTTP_201_CREATED)
def revise_draft_new_version(
    draft_id: uuid.UUID,
    payload: ReviseDraftRequest,
    db: Session = Depends(get_db),
    lawyer_user: User = Depends(require_role("lawyer")),
):
    old_doc = db.query(GeneratedDocument).filter(GeneratedDocument.id == draft_id).first()
    if not old_doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Draft not found")

    latest = (
        db.query(GeneratedDocument)
        .filter(GeneratedDocument.case_id == old_doc.case_id)
        .order_by(GeneratedDocument.version.desc())
        .first()
    )
    next_version = (latest.version + 1) if latest else 1

    existing = _unpack_draft_payload(old_doc.draft_text)
    existing["content_text"] = payload.revised_text

    new_doc = GeneratedDocument(
        case_id=old_doc.case_id,
        document_type=old_doc.document_type,
        version=next_version,
        draft_text=_pack_draft_payload(existing, lawyer_notes=payload.lawyer_notes),
        status="IN_REVIEW",
    )
    db.add(new_doc)
    db.commit()
    db.refresh(new_doc)

    write_audit_log(
        db=db,
        action="DRAFT_REVISED_NEW_VERSION",
        resource_type="generated_document",
        actor_id=lawyer_user.id,
        case_id=old_doc.case_id,
        resource_id=str(new_doc.id),
    )

    return {
        "draft_id": str(new_doc.id),
        "version": new_doc.version,
        "status": new_doc.status,
    }


@router.post("/{draft_id}/approve")
def approve_draft(
    draft_id: uuid.UUID,
    db: Session = Depends(get_db),
    lawyer_user: User = Depends(require_role("lawyer")),
):
    doc = db.query(GeneratedDocument).filter(GeneratedDocument.id == draft_id).first()
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Draft not found")

    if doc.status == "APPROVED":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Draft is already approved and locked",
        )

    doc.status = "APPROVED"
    doc.approved_by_id = lawyer_user.id
    doc.approved_at = datetime.now(timezone.utc)

    case_obj = db.query(Case).filter(Case.id == doc.case_id).first()
    if case_obj:
        case_obj.status = "APPROVED_BY_LAWYER"

    db.commit()
    db.refresh(doc)

    write_audit_log(
        db=db,
        action="DRAFT_APPROVED_BY_LAWYER",
        resource_type="generated_document",
        actor_id=lawyer_user.id,
        case_id=doc.case_id,
        resource_id=str(doc.id),
    )

    return {
        "draft_id": str(doc.id),
        "case_id": str(doc.case_id),
        "version": doc.version,
        "status": doc.status,
        "approved_by_id": str(doc.approved_by_id),
        "approved_at": doc.approved_at.isoformat(),
    }
