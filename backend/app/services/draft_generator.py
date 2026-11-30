from datetime import datetime, timezone


def generate_initial_draft(case_obj, intake_answers: dict, language: str = "ur") -> dict:
    case_type = case_obj.case_type
    district = case_obj.district
    province = case_obj.province
    summary = intake_answers.get("initial_summary") or intake_answers.get("summary") or "[Details pending]"
    police_station = intake_answers.get("police_station", "[Police Station]")
    incident_date = intake_answers.get("incident_date", "[Date]")
    accused = intake_answers.get("accused_details", "[Accused Particulars]")
    witnesses = intake_answers.get("witnesses", "[Witnesses List]")
    sho_status = intake_answers.get("sho_status", "refused")

    if case_type == "fir_22a_22b":
        title = f"Petition u/s 22-A & 22-B CrPC - {district}"
        checklist = [
            "Copy of Petitioner CNIC",
            "Written application to SHO with diary/receiving receipt",
            "Complaint & receipt submitted to DPO / SP Complaint Cell",
            "Medical Legal Report (MLR) / documentary proof",
            "Attested Affidavit supporting petition"
        ]
        body = (
            f"IN THE COURT OF LEARNED EX-OFFICIO JUSTICE OF PEACE / SESSIONS JUDGE, {district.upper()} ({province.upper()})\n\n"
            f"PETITION UNDER SECTION 22-A & 22-B CR.P.C. FOR REGISTRATION OF CRIMINAL CASE (FIR)\n\n"
            f"Concerned Police Station: {police_station}, District {district}\n"
            f"Date of Occurrence: {incident_date}\n"
            f"SHO Action Status: {sho_status}\n"
            f"Proposed Accused: {accused}\n\n"
            f"RESPECTFULLY SHEWETH:\n"
            f"1. That the petitioner is a law-abiding citizen residing in District {district}.\n"
            f"2. That on {incident_date}, a cognizable offence occurred as detailed below:\n   {summary}\n"
            f"3. That the petitioner approached SHO Police Station {police_station} for registration of FIR, however, legal duty was not performed ({sho_status}).\n"
            f"4. That under Section 154 Cr.P.C., the SHO is statutorily bound to register an FIR upon disclosure of a cognizable offence.\n\n"
            f"PRAYER:\n"
            f"It is respectfully prayed that Respondent SHO Police Station {police_station} be directed to record the statement of the petitioner u/s 154 Cr.P.C. and proceed strictly in accordance with law.\n\n"
            f"[AI-GENERATED INITIAL DRAFT -- SUBJECT TO SUPERVISING LAWYER REVIEW & APPROVAL]"
        )
    elif case_type == "private_complaint":
        title = f"Private Complaint u/s 200 CrPC - {district}"
        checklist = [
            "Copy of Complainant CNIC",
            "Complete Private Complaint u/s 200 CrPC",
            "List of Witnesses (Fehrist-e-Gawahan)",
            "List of Documents & Exhibits (MLR, agreements, records)",
            "Certified copy of prior police application or 22-A/22-B order (if any)"
        ]
        body = (
            f"IN THE COURT OF LEARNED AREA MAGISTRATE / ILLAQAH MAGISTRATE, {district.upper()} ({province.upper()})\n\n"
            f"PRIVATE COMPLAINT (ISTIGHASA) UNDER SECTION 200 CR.P.C.\n\n"
            f"Police Station Jurisdiction: {police_station}, District {district}\n"
            f"Date of Occurrence: {incident_date}\n"
            f"Accused Persons: {accused}\n"
            f"Cited Witnesses: {witnesses}\n\n"
            f"RESPECTFULLY SHEWETH:\n"
            f"1. That the complainant brings this complaint regarding offences committed on {incident_date}.\n"
            f"2. Brief Facts of Offence:\n   {summary}\n"
            f"3. That ocular and documentary evidence supports the commission of the alleged offences, and witnesses named in the attached list are ready to depose.\n\n"
            f"PRAYER:\n"
            f"It is respectfully prayed that preliminary evidence of the complainant and witnesses be recorded u/s 200/202 Cr.P.C. and the accused be summoned to face trial according to law.\n\n"
            f"[AI-GENERATED INITIAL DRAFT -- SUBJECT TO SUPERVISING LAWYER REVIEW & APPROVAL]"
        )
    else:
        title = f"Family Suit ({case_type.title()}) - {district}"
        checklist = [
            "Copy of Petitioner CNIC",
            "Certified copy of Nikahnama",
            "Children B-Forms / Birth Certificates (if applicable)",
            "Supporting income/expense documents"
        ]
        body = (
            f"IN THE COURT OF LEARNED JUDGE FAMILY COURT, {district.upper()} ({province.upper()})\n\n"
            f"SUIT FOR {case_type.upper()} UNDER WEST PAKISTAN FAMILY COURTS ACT, 1964\n\n"
            f"RESPECTFULLY SHEWETH:\n"
            f"1. That the parties are governed by Muslim Personal Law and the Family Courts Act, 1964.\n"
            f"2. Brief Facts & Grounds:\n   {summary}\n"
            f"3. That the cause of action accrued within the territorial jurisdiction of this Learned Court at {district}.\n\n"
            f"PRAYER:\n"
            f"It is respectfully prayed that a decree for {case_type} be passed in favour of the plaintiff along with costs.\n\n"
            f"[AI-GENERATED INITIAL DRAFT -- SUBJECT TO SUPERVISING LAWYER REVIEW & APPROVAL]"
        )

    return {
        "title": title,
        "language": language,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "content_text": body,
        "filing_checklist": checklist,
        "disclaimer": "Unapproved AI draft. Valid only after supervising lawyer review and approval."
    }
