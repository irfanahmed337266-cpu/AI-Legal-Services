import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.core import Case, CaseIntake, User
from app.routers.deps import get_current_user, require_role
from app.services.audit import write_audit_log

router = APIRouter(prefix="/api/v1/cases", tags=["cases"])


class CreateCaseRequest(BaseModel):
    case_type: str = Field(min_length=2, max_length=60)
    province: str = Field(min_length=2, max_length=60)
    district: str = Field(min_length=2, max_length=80)
    court_name: str | None = Field(default=None, max_length=150)
    summary: str | None = Field(default=None, max_length=2000)


class IntakeSubmitRequest(BaseModel):
    questionnaire_version: str = "1.0"
    answers: dict
    mark_completed: bool = False


@router.post("", status_code=status.HTTP_201_CREATED)
def create_case(
    payload: CreateCaseRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    short_code = uuid.uuid4().hex[:6].upper()
    case_number = f"FL-{short_code}"

    new_case = Case(
        case_number=case_number,
        client_id=current_user.id,
        case_type=payload.case_type,
        province=payload.province,
        district=payload.district,
        court_name=payload.court_name,
        status="NEW",
    )
    db.add(new_case)
    db.flush()

    intake = CaseIntake(
        case_id=new_case.id,
        questionnaire_version="1.0",
        answers_json={"initial_summary": payload.summary} if payload.summary else {},
    )
    db.add(intake)
    db.commit()
    db.refresh(new_case)

    write_audit_log(
        db=db,
        action="CASE_CREATED",
        resource_type="case",
        actor_id=current_user.id,
        case_id=new_case.id,
        resource_id=str(new_case.id),
    )

    return {
        "id": str(new_case.id),
        "case_number": new_case.case_number,
        "case_type": new_case.case_type,
        "province": new_case.province,
        "district": new_case.district,
        "status": new_case.status,
    }


@router.get("")
def list_cases(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    roles = {r.role for r in current_user.roles}
    if "lawyer" in roles or "admin" in roles:
        cases = db.query(Case).order_by(Case.created_at.desc()).all()
    else:
        cases = (
            db.query(Case)
            .filter(Case.client_id == current_user.id)
            .order_by(Case.created_at.desc())
            .all()
        )
    return [
        {
            "id": str(c.id),
            "case_number": c.case_number,
            "case_type": c.case_type,
            "province": c.province,
            "district": c.district,
            "status": c.status,
            "client_id": str(c.client_id),
        }
        for c in cases
    ]


@router.get("/{case_id}")
def get_case(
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

    return {
        "id": str(case_obj.id),
        "case_number": case_obj.case_number,
        "client_id": str(case_obj.client_id),
        "case_type": case_obj.case_type,
        "province": case_obj.province,
        "district": case_obj.district,
        "court_name": case_obj.court_name,
        "status": case_obj.status,
    }


@router.post("/{case_id}/intake")
def submit_intake(
    case_id: uuid.UUID,
    payload: IntakeSubmitRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    case_obj = db.query(Case).filter(Case.id == case_id).first()
    if not case_obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")
    if case_obj.client_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")

    intake = db.query(CaseIntake).filter(CaseIntake.case_id == case_id).first()
    if not intake:
        intake = CaseIntake(case_id=case_id, questionnaire_version=payload.questionnaire_version)
        db.add(intake)

    merged = dict(intake.answers_json or {})
    merged.update(payload.answers)
    intake.answers_json = merged
    intake.questionnaire_version = payload.questionnaire_version
    if payload.mark_completed:
        from datetime import datetime, timezone
        intake.completed_at = datetime.now(timezone.utc)
        case_obj.status = "INTAKE_COMPLETED"

    db.commit()
    db.refresh(intake)

    write_audit_log(
        db=db,
        action="CASE_INTAKE_UPDATED",
        resource_type="case_intake",
        actor_id=current_user.id,
        case_id=case_obj.id,
        resource_id=str(intake.id),
    )

    return {
        "case_id": str(case_obj.id),
        "status": case_obj.status,
        "completed_at": intake.completed_at.isoformat() if intake.completed_at else None,
        "answers_keys": list(intake.answers_json.keys()),
    }


@router.get("/lawyer/ping")
def lawyer_role_check(current_user: User = Depends(require_role("lawyer"))):
    return {"lawyer_verified": True, "user_id": str(current_user.id)}
