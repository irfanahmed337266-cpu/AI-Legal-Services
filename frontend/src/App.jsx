import { useEffect, useState } from 'react'

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const WA_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER || '923048778452').replace(/\D/g, '')

const FAMILY_DOC_GUIDES = {
  ur: {
    talaq_khula: {
      heading: 'طلاق / خلع — مطلوبہ دستاویزات کی فہرست',
      items: [
        'نکاح نامہ (اصل یا مصدقہ کاپی)',
        'فریقین کے کمپیوٹرائزڈ شناختی کارڈ (CNIC) کی کاپیاں',
        'طلاق یا خلع کا تحریری نوٹس / درخواست (اگر تیار یا دائر کی جا چکی ہو)',
        'بچوں کے ب فارم (Form-B) یا پیدائش سرٹیفکیٹ (اگر بچے ہوں)',
        'حق مہر، جہیز یا خرچے سے متعلق کاغذات (اگر متعلقہ ہوں)'
      ]
    },
    jahez_maintenance: {
      heading: 'جہیز اور نانِ نفقہ — مطلوبہ دستاویزات کی فہرست',
      items: [
        'نکاح نامہ (اصل یا کاپی) اور حق مہر کی تفصیل',
        'فریقین کے کمپیوٹرائزڈ شناختی کارڈ (CNIC) کی کاپیاں',
        'جہیز کی فہرست، خریداری کی رسیدات/بل، تصاویر یا گواہان کی تفصیل',
        'بچوں کے ب فارم یا پیدائش سرٹیفکیٹ (اگر بچوں کا نانِ نفقہ بھی شامل ہو)',
        'نانِ نفقہ / گزارہ، گھریلو اخراجات یا آمدن سے متعلق کاغذات / ثبوت'
      ]
    }
  },
  en: {
    talaq_khula: {
      heading: 'Talaq / Khula — Required Documents Checklist',
      items: [
        'Nikahnama (Original or Certified Copy)',
        'CNIC Copies of Both Parties',
        'Written Talaq Notice or Khula Petition (if already prepared or filed)',
        'Children Form-B / Birth Certificates (if applicable)',
        'Dower (Haq Mehr), Dowry, or Expense Records (if relevant)'
      ]
    },
    jahez_maintenance: {
      heading: 'Dowry (Jahez) & Maintenance — Required Documents Checklist',
      items: [
        'Nikahnama (Original or Copy) with Dower (Haq Mehr) Details',
        'CNIC Copies of Both Parties',
        'Dowry (Jahez) Articles List, Purchase Receipts/Bills, Photos, or Witness Details',
        'Children Form-B / Birth Certificates (if child maintenance is claimed)',
        'Maintenance, Household Expense, or Income Proof Documents (if available)'
      ]
    }
  }
}

const COPY = {
  ur: {
    title: 'پاکستان فری اے آئی لیگل سروسز',
    heroBanner: 'پورے پاکستان میں مفت اے آئی قانونی سہولت (Free AI Legal Service) — آسان مسودے، دستاویزی چیک لسٹ اور رہنمائی کے ساتھ اپنا کیس خود مضبوط بنائیں اور آگے بڑھائیں۔',
    switchLang: 'English',
    installApp: 'ایپ انسٹال کریں',
    whatsappBtn: 'وکیل سے بات کریں (WhatsApp)',
    disclaimer: 'نوٹ: یہ سروس ابتدائی مسودے، دستاویزی چیک لسٹ اور رہنمائی فراہم کرتی ہے۔ حتمی قانونی رائے، ترمیم یا عدالتی نمائندگی کے لیے تصدیق شدہ وکیل سے بھی رابطہ کیا جا سکتا ہے۔',
    step1Title: '1. کیس یا درخواست چنیں',
    step1Desc: 'ایف آئی آر (154)، 22-A/B، استغاثہ یا فیملی کیس',
    step2Title: '2. دستاویزات اور تفصیل',
    step2Desc: 'مطلوبہ کاغذات دیکھیں، اپ لوڈ کریں اور تفصیل درج کریں',
    step3Title: '3. ڈرافٹ، فائلنگ اور رابطہ',
    step3Desc: 'مسودہ، چیک لسٹ، فائلنگ اسٹیج اور وکیل سے رابطہ',
    loginTab: 'لاگ ان',
    registerTab: 'نیا اکاؤنٹ',
    fullName: 'مکمل نام (ٹیسٹ)',
    email: 'ای میل',
    password: 'پاس ورڈ (کم از کم 8 حروف)',
    loginBtn: 'لاگ ان کریں',
    registerBtn: 'اکاؤنٹ بنائیں',
    logoutBtn: 'لاگ آؤٹ',
    lawyerBadge: 'تصدیق شدہ وکیل ورک فلو پینل',
    clientBadge: 'کلائنٹ کیس اور چیک لسٹ پورٹل',
    tabCriminal: 'ایف آئی آر (154 / 22-A/B) اور استغاثہ',
    tabFamily: 'فیملی کیسز (طلاق، خلع، نان نفقہ، جہیز)',
    caseType: 'درخواست / کیس کی نوعیت',
    province: 'صوبہ',
    district: 'ضلع',
    policeStation: 'متعلقہ تھانہ',
    incidentDate: 'وقوعہ کی تاریخ',
    shoStatus: 'تھانہ میں کارروائی کی صورتحال',
    accusedDetails: 'ملزمان کے نام و پتہ',
    witnesses: 'گواہان کے نام (Private Complaint)',
    marriageDetails: 'نکاح / شادی کی تاریخ اور مقام',
    childrenDetails: 'بچوں کی تعداد اور عمریں (حضانت / خرچہ)',
    claimDemand: 'مطالبہ (طلاق / خلع، نان و نفقہ، حق مہر یا جہیز کی واپسی)',
    combinedHint: 'نوٹ: ایک خاتون قانون کے مطابق خلع، نان و نفقہ، حق مہر اور جہیز کا مطالبہ ایک ہی دعوے میں اکٹھا بھی کر سکتی ہے۔',
    summary: 'وقوعہ / کیس کی مکمل تفصیل (صرف ٹیسٹ ڈیٹا)',
    submit: 'کیس جمع کریں اور AI ڈرافٹ بنائیں',
    uploadTitle: 'دستاویزات اپ لوڈ کریں (نکاح نامہ، CNIC، جہیز لسٹ، رسید، MLR)',
    uploadHint: 'اوپر دی گئی فہرست کے مطابق فائلیں منتخب کریں (PDF, JPG, PNG, DOC)',
    removeFileBtn: 'ہٹائیں',
    myCases: 'میرے کیسز اور موجودہ اسٹیج',
    openBtn: 'کھولیں',
    reviseLabel: 'وکیل کی ترمیم / نیا ورژن بنائیں',
    reviseNotesPlaceholder: 'ترمیم کا نوٹ (مثلاً دفعہ یا گواہ کی تفصیل)',
    reviseBtn: 'نیا ورژن محفوظ کریں (Save v+1)',
    approveBtn: 'وکیل کی منظوری دیں (Approve)',
    readyFilingBtn: 'فائلنگ کے لیے تیار قرار دیں',
    markFiledBtn: 'عدالت / تھانہ میں دائر شدہ درج کریں',
    courtInput: 'عدالت یا فورم کا نام',
    refInput: 'ڈائری / کیس نمبر (اختیاری)',
    milestoneTitle: 'اگلی پیشی / کارروائی کا عنوان',
    milestoneDate: 'اگلی تاریخ',
    milestoneNotes: 'پیشی / ہدایت کا نوٹ',
    saveMilestoneBtn: 'اگلی تاریخ / مرحلہ محفوظ کریں',
    printBtn: 'فائلنگ پیک کاپی / پرنٹ کریں',
    approvedTag: 'منظور شدہ از وکیل (APPROVED)',
    pendingTag: 'زیرِ جائزہ وکیل (DRAFT)',
    checklistTitle: 'دستاویزات چیک لسٹ (ٹک کریں):',
    saveChecklistBtn: 'چیک لسٹ محفوظ کریں',
    familyTypes: {
      combined_family: 'اکٹھا فیملی دعویٰ (خلع + نان و نفقہ + جہیز / حق مہر)',
      khula: 'طلاق / خلع (Dissolution of Marriage)',
      maintenance: 'نان و نفقہ (Maintenance)',
      dower: 'جہیز اور حق مہر کی واپسی (Dowry & Dower)',
      custody: 'حضانتِ اطفال (Child Custody)'
    },
    criminalTypes: {
      fir_154: 'درخواست برائے اندراجِ مقدمہ / FIR Application (u/s 154 CrPC)',
      fir_22a_22b: 'اندراجِ مقدمہ 22-A & 22-B CrPC',
      private_complaint: 'استغاثہ / Private Complaint (u/s 200)'
    },
    shoOptions: {
      refused: 'درخواست وصول ہوئی، FIR درج نہ ہوئی',
      not_received: 'تھانہ نے درخواست لینے سے انکار کیا',
      dpo_pending: 'DPO / SP شکایت سیل میں درخواست زیرِ غور'
    }
  },
  en: {
    title: 'Pakistan Free AI Legal Services',
    heroBanner: 'Free AI Legal Service Across All of Pakistan — Prepare drafts, document checklists, and case steps easily so you can pursue and win your case with confidence.',
    switchLang: 'اردو',
    installApp: 'Install App',
    whatsappBtn: 'Talk to Lawyer (WhatsApp)',
    disclaimer: 'Notice: This service provides initial drafts, document checklists, and guidance. You may also contact a verified lawyer for final legal review or court representation.',
    step1Title: '1. Select Case Matter',
    step1Desc: 'FIR (154), 22-A/B, Complaint, or Family',
    step2Title: '2. Documents & Case Facts',
    step2Desc: 'Review required documents, upload files, enter details',
    step3Title: '3. Draft, Filing & Support',
    step3Desc: 'Review draft, track filing, or contact lawyer',
    loginTab: 'Login',
    registerTab: 'Register',
    fullName: 'Full Name (Test)',
    email: 'Email',
    password: 'Password (min 8 chars)',
    loginBtn: 'Sign In',
    registerBtn: 'Create Account',
    logoutBtn: 'Logout',
    lawyerBadge: 'Supervising Lawyer Workflow Panel',
    clientBadge: 'Client Case & Checklist Portal',
    tabCriminal: 'FIR (154 / 22-A/B) & Private Complaint',
    tabFamily: 'Family Law (Talaq, Khula, Maintenance, Jahez)',
    caseType: 'Petition / Case Type',
    province: 'Province',
    district: 'District',
    policeStation: 'Concerned Police Station',
    incidentDate: 'Date of Incident',
    shoStatus: 'Police Station Action Status',
    accusedDetails: 'Proposed Accused Details',
    witnesses: 'Witnesses List (Private Complaint)',
    marriageDetails: 'Nikah / Marriage Date & Place',
    childrenDetails: 'Children Count & Ages (Custody / Maintenance)',
    claimDemand: 'Claim / Relief Details (Talaq/Khula, Maintenance, Dower, or Jahez)',
    combinedHint: 'Note: Under Pakistani Family Law, a woman can claim Khula, Maintenance, Dower, and Dowry (Jahez) together in a single combined suit.',
    summary: 'Complete Case / Incident Facts (Test Data Only)',
    submit: 'Submit Case & Generate AI Draft',
    uploadTitle: 'Upload Case Documents (Nikahnama, CNIC, Jahez List, Receipts, MLR)',
    uploadHint: 'Select files matching the checklist above (PDF, JPG, PNG, DOC)',
    removeFileBtn: 'Remove',
    myCases: 'Cases & Workflow Stage',
    openBtn: 'Open',
    reviseLabel: 'Lawyer Revision Editor (Creates Next Version)',
    reviseNotesPlaceholder: 'Revision notes (e.g., added section or witness details)',
    reviseBtn: 'Save Revised Version',
    approveBtn: 'Approve Draft as Lawyer',
    readyFilingBtn: 'Mark Ready for Filing',
    markFiledBtn: 'Record Court / Forum Filing',
    courtInput: 'Court or Forum Name',
    refInput: 'Diary / Case Reference (Optional)',
    milestoneTitle: 'Next Hearing / Action Title',
    milestoneDate: 'Next Date',
    milestoneNotes: 'Hearing / Action Notes',
    saveMilestoneBtn: 'Save Hearing / Milestone',
    printBtn: 'Copy / Print Approved Filing Pack',
    approvedTag: 'APPROVED BY LAWYER',
    pendingTag: 'PENDING LAWYER REVIEW (DRAFT)',
    checklistTitle: 'Filing Checklist (Check Verified Items):',
    saveChecklistBtn: 'Save Checklist Progress',
    familyTypes: {
      combined_family: 'Combined Family Suit (Khula + Maintenance + Jahez / Dower)',
      khula: 'Talaq / Khula (Dissolution of Marriage)',
      maintenance: 'Maintenance (Nan-o-Nafqa)',
      dower: 'Dowry (Jahez) & Dower Recovery',
      custody: 'Child Custody (Hizanat)'
    },
    criminalTypes: {
      fir_154: 'First Information Report / FIR Application (u/s 154 CrPC)',
      fir_22a_22b: 'FIR Petition u/s 22-A & 22-B CrPC',
      private_complaint: 'Private Complaint u/s 200 CrPC'
    },
    shoOptions: {
      refused: 'Received by SHO, FIR not registered',
      not_received: 'Police Station refused receipt',
      dpo_pending: 'Submitted to DPO / SP Cell'
    }
  }
}
export default function App() {
  const [lang, setLang] = useState('ur')
  const [installPrompt, setInstallPrompt] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('pk_legal_token') || '')
  const [user, setUser] = useState(null)
  const [authMode, setAuthMode] = useState('login')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [category, setCategory] = useState('family')
  const [caseType, setCaseType] = useState('combined_family')
  const [province, setProvince] = useState('Punjab')
  const [district, setDistrict] = useState('Lahore')
  const [policeStation, setPoliceStation] = useState('')
  const [incidentDate, setIncidentDate] = useState('')
  const [shoStatus, setShoStatus] = useState('refused')
  const [accusedDetails, setAccusedDetails] = useState('')
  const [witnesses, setWitnesses] = useState('')
  const [marriageDetails, setMarriageDetails] = useState('')
  const [childrenDetails, setChildrenDetails] = useState('')
  const [claimDemand, setClaimDemand] = useState('')
  const [summary, setSummary] = useState('')

  const [cases, setCases] = useState([])
  const [selectedCaseId, setSelectedCaseId] = useState(null)
  const [caseDocs, setCaseDocs] = useState({})
  const [activeDraft, setActiveDraft] = useState(null)
  const [revisedText, setRevisedText] = useState('')
  const [lawyerNotes, setLawyerNotes] = useState('')
  const [checkedItems, setCheckedItems] = useState([])
  const [courtName, setCourtName] = useState('')
  const [diaryRef, setDiaryRef] = useState('')
  const [milestones, setMilestones] = useState([])
  const [milestoneTitle, setMilestoneTitle] = useState('')
  const [milestoneDate, setMilestoneDate] = useState('')
  const [milestoneNotes, setMilestoneNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')

  const t = COPY[lang]
  const docGuide = FAMILY_DOC_GUIDES[lang]
  const isLawyer = user?.roles?.includes('lawyer')
  const currentDocs = selectedCaseId ? (caseDocs[selectedCaseId] || []) : []

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr'
  }, [lang])

  useEffect(() => {
    const handler = (e) => { e.preventDefault(); setInstallPrompt(e) }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  useEffect(() => {
    if (!token) { setUser(null); setCases([]); return }
    fetch(`${API_BASE}/api/v1/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((me) => { setUser(me); loadCases(token) })
      .catch(() => { localStorage.removeItem('pk_legal_token'); setToken('') })
  }, [token])

  const loadCases = async (authToken) => {
    const res = await fetch(`${API_BASE}/api/v1/cases`, { headers: { Authorization: `Bearer ${authToken}` } })
    if (res.ok) {
      const list = await res.json()
      setCases(list)
      if (list.length > 0 && !selectedCaseId) setSelectedCaseId(list[0].id)
    }
  }

  const loadMilestones = async (caseId) => {
    const res = await fetch(`${API_BASE}/api/v1/workflow/cases/${caseId}/milestones`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    if (res.ok) setMilestones(await res.json())
    else setMilestones([])
  }

  const selectDraft = (doc, caseId) => {
    const wrapped = { ...doc, case_id: caseId }
    setSelectedCaseId(caseId)
    setActiveDraft(wrapped)
    setRevisedText(doc.content?.content_text || '')
    setLawyerNotes(doc.content?.lawyer_notes || '')
    loadMilestones(caseId)
  }

  const handleFilesSelected = (e) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    const targetId = selectedCaseId || (cases[0]?.id ?? 'general')
    const mapped = files.map((f) => ({
      name: f.name,
      sizeKb: Math.max(1, Math.round(f.size / 1024)),
      type: f.type || 'file'
    }))
    setCaseDocs((prev) => ({
      ...prev,
      [targetId]: [...(prev[targetId] || []), ...mapped]
    }))
    setStatusMsg(`${mapped.length} document(s) attached to case.`)
    e.target.value = ''
  }

  const handleRemoveDoc = (idx) => {
    const targetId = selectedCaseId || (cases[0]?.id ?? 'general')
    setCaseDocs((prev) => ({
      ...prev,
      [targetId]: (prev[targetId] || []).filter((_, i) => i !== idx)
    }))
  }

  const buildWhatsAppUrl = () => {
    const typeLabel = t.criminalTypes[caseType] || t.familyTypes[caseType] || caseType
    const draftInfo = activeDraft ? `Draft v${activeDraft.version} (${activeDraft.status})` : 'No draft yet'
    const text = [
      'Assalam-o-Alaikum - Pakistan Free AI Legal Services',
      `Matter: ${typeLabel}`,
      `Location: ${district}, ${province}`,
      `Draft Status: ${draftInfo}`,
      `Checklist Verified: ${checkedItems.length} items`,
      `Attached Docs: ${currentDocs.length} file(s)`
    ].join('\n')
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`
  }

  const handleAuth = async (e) => {
    e.preventDefault()
    setLoading(true); setStatusMsg('')
    try {
      if (authMode === 'register') {
        const regRes = await fetch(`${API_BASE}/api/v1/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ full_name: fullName, email, password, preferred_language: lang })
        })
        if (!regRes.ok) throw new Error((await regRes.json()).detail || 'Registration failed')
      }
      const loginRes = await fetch(`${API_BASE}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const data = await loginRes.json()
      if (!loginRes.ok) throw new Error(data.detail || 'Login failed')
      localStorage.setItem('pk_legal_token', data.access_token)
      setToken(data.access_token)
    } catch (err) {
      setStatusMsg(err.message === 'Failed to fetch' ? `Backend server (${API_BASE}) se rabta nahi ho saka. Check karein ke uvicorn chal raha hai.` : err.message)
    } finally { setLoading(false) }
  }

  const handleCaseSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setStatusMsg('')
    try {
      const backendCaseType = caseType === 'combined_family' ? 'maintenance' : caseType
      const combinedSummary = category === 'family'
        ? [summary, marriageDetails && `Marriage: ${marriageDetails}`, childrenDetails && `Children: ${childrenDetails}`, claimDemand && `Claim: ${claimDemand}`].filter(Boolean).join(' | ')
        : summary

      const caseRes = await fetch(`${API_BASE}/api/v1/cases`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ case_type: backendCaseType, province, district, summary: combinedSummary })
      })
      const created = await caseRes.json()
      if (!caseRes.ok) throw new Error(created.detail || 'Case creation failed')

      setSelectedCaseId(created.id)
      if (caseDocs['general']?.length) {
        setCaseDocs((prev) => ({
          ...prev,
          [created.id]: [...(prev[created.id] || []), ...prev['general']],
          general: []
        }))
      }

      await fetch(`${API_BASE}/api/v1/cases/${created.id}/intake`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          questionnaire_version: '1.2',
          answers: {
            summary: combinedSummary,
            selected_sub_type: caseType,
            police_station: policeStation,
            incident_date: incidentDate,
            sho_status: shoStatus,
            accused_details: accusedDetails,
            witnesses,
            marriage_details: marriageDetails,
            children_details: childrenDetails,
            claim_demand: claimDemand
          },
          mark_completed: true
        })
      })

      const draftRes = await fetch(`${API_BASE}/api/v1/drafts/cases/${created.id}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ language: lang })
      })
      const draftData = await draftRes.json()
      if (!draftRes.ok) throw new Error(draftData.detail || 'Draft generation failed')
      selectDraft(draftData, created.id)
      loadCases(token)
    } catch (err) { setStatusMsg(err.message) } finally { setLoading(false) }
  }

  const handleOpenCaseDraft = async (caseId) => {
    setStatusMsg('')
    setSelectedCaseId(caseId)
    loadMilestones(caseId)
    const res = await fetch(`${API_BASE}/api/v1/drafts/cases/${caseId}`, { headers: { Authorization: `Bearer ${token}` } })
    if (res.ok) {
      const list = await res.json()
      if (list.length > 0) selectDraft(list[0], caseId)
    }
  }

  const handleReviseDraft = async () => {
    if (!activeDraft || revisedText.trim().length < 20) {
      setStatusMsg('Revised text must be at least 20 characters.')
      return
    }
    const res = await fetch(`${API_BASE}/api/v1/drafts/${activeDraft.draft_id}/revise`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ revised_text: revisedText, lawyer_notes: lawyerNotes || null })
    })
    const data = await res.json()
    if (res.ok) {
      setStatusMsg(`Saved new draft version v${data.version} (${data.status}).`)
      await handleOpenCaseDraft(activeDraft.case_id)
      loadCases(token)
    } else setStatusMsg(data.detail || 'Revision failed')
  }

  const toggleChecklistItem = (item) => {
    setCheckedItems((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]))
  }

  const handleSaveChecklist = async (caseId) => {
    const res = await fetch(`${API_BASE}/api/v1/workflow/cases/${caseId}/checklist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ verified_items: checkedItems })
    })
    if (res.ok) {
      const out = await res.json()
      setStatusMsg(`Checklist saved (${out.verified_count} items verified).`)
    }
  }

  const handleApproveDraft = async (draftId) => {
    const res = await fetch(`${API_BASE}/api/v1/drafts/${draftId}/approve`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    })
    const data = await res.json()
    if (res.ok) {
      setActiveDraft((prev) => (prev ? { ...prev, status: 'APPROVED' } : prev))
      loadCases(token)
    } else setStatusMsg(data.detail || 'Approval failed')
  }

  const handleReadyForFiling = async (caseId) => {
    const res = await fetch(`${API_BASE}/api/v1/workflow/cases/${caseId}/mark-ready-for-filing`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    })
    const data = await res.json()
    if (res.ok) { setStatusMsg(`Case status: ${data.case_status}`); loadCases(token) }
    else setStatusMsg(data.detail || 'Failed')
  }

  const handleMarkFiled = async (caseId) => {
    if (!courtName.trim()) { setStatusMsg('Please enter court or forum name.'); return }
    const res = await fetch(`${API_BASE}/api/v1/workflow/cases/${caseId}/mark-filed`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ court_or_forum: courtName, diary_or_case_ref: diaryRef || null })
    })
    const data = await res.json()
    if (res.ok) { setStatusMsg(`Case status: ${data.case_status}`); setCourtName(''); setDiaryRef(''); loadCases(token) }
    else setStatusMsg(data.detail || 'Failed')
  }

  const handleSaveMilestone = async (caseId) => {
    if (!milestoneTitle.trim()) { setStatusMsg('Please enter hearing or action title.'); return }
    const res = await fetch(`${API_BASE}/api/v1/workflow/cases/${caseId}/milestones`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: milestoneTitle,
        next_date: milestoneDate || null,
        notes: milestoneNotes || null
      })
    })
    const data = await res.json()
    if (res.ok) {
      setStatusMsg('Hearing / milestone saved.')
      setMilestoneTitle('')
      setMilestoneDate('')
      setMilestoneNotes('')
      loadMilestones(caseId)
    } else setStatusMsg(data.detail || 'Failed to save milestone')
  }

  const handleCopyOrPrintPack = async () => {
    if (!activeDraft) return
    const pack = [
      `DRAFT VERSION: v${activeDraft.version} | STATUS: ${activeDraft.status}`,
      '',
      activeDraft.content?.content_text || '',
      '',
      'VERIFIED CHECKLIST:',
      ...checkedItems.map((x) => `[x] ${x}`)
    ].join('\n')
    try {
      await navigator.clipboard.writeText(pack)
      setStatusMsg('Filing pack copied to clipboard.')
    } catch {
      window.print()
    }
  }

  const logout = () => { localStorage.removeItem('pk_legal_token'); setToken(''); setUser(null); setActiveDraft(null) }

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="brand-wrap">
          <div className="brand-mark">⚖</div>
          <h1>{t.title}</h1>
        </div>
        <div className="header-actions">
          <a href={buildWhatsAppUrl()} target="_blank" rel="noreferrer" className="btn-wa">{t.whatsappBtn}</a>
          {installPrompt && <button type="button" className="btn btn-outline" onClick={() => { installPrompt.prompt(); setInstallPrompt(null) }}>{t.installApp}</button>}
          <button type="button" className="btn btn-outline" onClick={() => setLang(lang === 'ur' ? 'en' : 'ur')}>{t.switchLang}</button>
          {user && <button type="button" className="btn btn-outline" onClick={logout}>{t.logoutBtn}</button>}
        </div>
      </header>

      <main className="content">
        <div className="hero-strip" style={{ background: '#ecfdf5', borderColor: '#a7f3d0' }}>
          <strong style={{ color: '#065f46', fontSize: '0.98rem' }}>{t.heroBanner}</strong>
        </div>

        <div className="banner-notice">{t.disclaimer}</div>

        <div className="steps-row">
          <div className="step-card">
            <span className="step-num">{t.step1Title}</span>
            <span className="step-desc">{t.step1Desc}</span>
          </div>
          <div className="step-card">
            <span className="step-num">{t.step2Title}</span>
            <span className="step-desc">{t.step2Desc}</span>
          </div>
          <div className="step-card">
            <span className="step-num">{t.step3Title}</span>
            <span className="step-desc">{t.step3Desc}</span>
          </div>
        </div>

        {!user ? (
          <form className="card" style={{ maxWidth: '480px', width: '100%', margin: '0 auto' }} onSubmit={handleAuth}>
            <div className="tab-row">
              <button type="button" className={`tab-btn ${authMode === 'login' ? 'active' : ''}`} onClick={() => setAuthMode('login')}>{t.loginTab}</button>
              <button type="button" className={`tab-btn ${authMode === 'register' ? 'active' : ''}`} onClick={() => setAuthMode('register')}>{t.registerTab}</button>
            </div>
            {authMode === 'register' && <div className="field"><label>{t.fullName}</label><input value={fullName} onChange={(e) => setFullName(e.target.value)} required /></div>}
            <div className="field"><label>{t.email}</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
            <div className="field"><label>{t.password}</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
            <button type="submit" className="btn btn-primary" disabled={loading}>{authMode === 'login' ? t.loginBtn : t.registerBtn}</button>
          </form>
        ) : (
          <>
            <div className="hero-strip">
              <div>
                <strong>{user.full_name}</strong>
                <div style={{ fontSize: '0.86rem', color: '#475569' }}>{isLawyer ? t.lawyerBadge : t.clientBadge}</div>
              </div>
              <a href={buildWhatsAppUrl()} target="_blank" rel="noreferrer" className="btn-wa">{t.whatsappBtn}</a>
            </div>

            <div className="workspace-grid">
              <div className="stack">
                {!isLawyer && (
                  <div className="card">
                    <h2 className="card-title">{t.step1Title} &amp; {t.step2Title}</h2>
                    <div className="tab-row">
                      <button type="button" className={`tab-btn ${category === 'family' ? 'active' : ''}`} onClick={() => { setCategory('family'); setCaseType('combined_family') }}>{t.tabFamily}</button>
                      <button type="button" className={`tab-btn ${category === 'criminal' ? 'active' : ''}`} onClick={() => { setCategory('criminal'); setCaseType('fir_154') }}>{t.tabCriminal}</button>
                    </div>
                    <form onSubmit={handleCaseSubmit}>
                      <div className="field">
                        <label>{t.caseType}</label>
                        <select value={caseType} onChange={(e) => setCaseType(e.target.value)}>
                          {category === 'family' ? (
                            <>
                              <option value="combined_family">{t.familyTypes.combined_family}</option>
                              <option value="khula">{t.familyTypes.khula}</option>
                              <option value="maintenance">{t.familyTypes.maintenance}</option>
                              <option value="dower">{t.familyTypes.dower}</option>
                              <option value="custody">{t.familyTypes.custody}</option>
                            </>
                          ) : (
                            <>
                              <option value="fir_154">{t.criminalTypes.fir_154}</option>
                              <option value="fir_22a_22b">{t.criminalTypes.fir_22a_22b}</option>
                              <option value="private_complaint">{t.criminalTypes.private_complaint}</option>
                            </>
                          )}
                        </select>
                      </div>

                      {category === 'family' && (
                        <>
                          <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', color: '#1e3a8a', padding: '10px 12px', borderRadius: '9px', fontSize: '0.86rem', marginBottom: '12px' }}>
                            {t.combinedHint}
                          </div>

                          <div className="checklist-box" style={{ marginTop: 0, marginBottom: '14px' }}>
                            <h3>{docGuide.talaq_khula.heading}</h3>
                            {docGuide.talaq_khula.items.map((item, idx) => (
                              <label key={`tk-${idx}`} className="check-row">
                                <input type="checkbox" checked={checkedItems.includes(item)} onChange={() => toggleChecklistItem(item)} />
                                <span>{item}</span>
                              </label>
                            ))}

                            <h3 style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid #bbf7d0' }}>
                              {docGuide.jahez_maintenance.heading}
                            </h3>
                            {docGuide.jahez_maintenance.items.map((item, idx) => (
                              <label key={`jm-${idx}`} className="check-row">
                                <input type="checkbox" checked={checkedItems.includes(item)} onChange={() => toggleChecklistItem(item)} />
                                <span>{item}</span>
                              </label>
                            ))}
                          </div>
                        </>
                      )}

                      <div className="field"><label>{t.province}</label><input value={province} onChange={(e) => setProvince(e.target.value)} required /></div>
                      <div className="field"><label>{t.district}</label><input value={district} onChange={(e) => setDistrict(e.target.value)} required /></div>
                      {category === 'criminal' ? (
                        <>
                          <div className="field"><label>{t.policeStation}</label><input value={policeStation} onChange={(e) => setPoliceStation(e.target.value)} required /></div>
                          <div className="field"><label>{t.incidentDate}</label><input type="date" value={incidentDate} onChange={(e) => setIncidentDate(e.target.value)} required /></div>
                          {caseType === 'fir_22a_22b' && (
                            <div className="field">
                              <label>{t.shoStatus}</label>
                              <select value={shoStatus} onChange={(e) => setShoStatus(e.target.value)}>
                                <option value="refused">{t.shoOptions.refused}</option>
                                <option value="not_received">{t.shoOptions.not_received}</option>
                                <option value="dpo_pending">{t.shoOptions.dpo_pending}</option>
                              </select>
                            </div>
                          )}
                          <div className="field"><label>{t.accusedDetails}</label><textarea rows={2} value={accusedDetails} onChange={(e) => setAccusedDetails(e.target.value)} /></div>
                          {caseType === 'private_complaint' && <div className="field"><label>{t.witnesses}</label><textarea rows={2} value={witnesses} onChange={(e) => setWitnesses(e.target.value)} /></div>}
                        </>
                      ) : (
                        <>
                          <div className="field"><label>{t.marriageDetails}</label><input value={marriageDetails} onChange={(e) => setMarriageDetails(e.target.value)} /></div>
                          <div className="field"><label>{t.childrenDetails}</label><input value={childrenDetails} onChange={(e) => setChildrenDetails(e.target.value)} /></div>
                          <div className="field"><label>{t.claimDemand}</label><textarea rows={2} value={claimDemand} onChange={(e) => setClaimDemand(e.target.value)} /></div>
                        </>
                      )}
                      <div className="field"><label>{t.summary}</label><textarea rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} required /></div>
                      <button type="submit" className="btn btn-primary" disabled={loading}>{t.submit}</button>
                    </form>
                  </div>
                )}

                <div className="card">
                  <h3 className="card-title">{t.uploadTitle}</h3>
                  <div style={{ fontSize: '0.84rem', color: '#64748b', marginBottom: '8px' }}>{t.uploadHint}</div>
                  <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" onChange={handleFilesSelected} />
                  {currentDocs.length > 0 && (
                    <div className="upload-list">
                      {currentDocs.map((f, idx) => (
                        <div key={idx} className="upload-chip">
                          <span><strong>{f.name}</strong> ({f.sizeKb} KB)</span>
                          <button type="button" className="btn" style={{ padding: '4px 10px', background: '#fee2e2', color: '#991b1b', fontSize: '0.78rem' }} onClick={() => handleRemoveDoc(idx)}>{t.removeFileBtn}</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="card">
                  <h3 className="card-title">{t.myCases}</h3>
                  {cases.length === 0 ? (
                    <div style={{ color: '#64748b', fontSize: '0.9rem' }}>No cases yet.</div>
                  ) : (
                    cases.map((c) => (
                      <div key={c.id} className="case-item">
                        <div>
                          <strong>{c.case_number}</strong> — {c.case_type} ({c.district})
                          <div><span className="status-pill">{c.status}</span></div>
                        </div>
                        <button type="button" className="btn" style={{ background: '#0f5132', color: '#fff' }} onClick={() => handleOpenCaseDraft(c.id)}>{t.openBtn}</button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="stack">
                {activeDraft && (
                  <div className="card" dir="ltr">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <span className={`status-pill ${activeDraft.status === 'APPROVED' ? 'approved' : ''}`}>
                        {activeDraft.status === 'APPROVED' ? t.approvedTag : t.pendingTag} (v{activeDraft.version})
                      </span>
                    </div>
                    <pre className="draft-box">{activeDraft.content?.content_text}</pre>

                    {activeDraft.status === 'APPROVED' && (
                      <button type="button" className="btn" style={{ background: '#0f766e', color: '#fff', marginTop: '10px', width: '100%' }} onClick={handleCopyOrPrintPack}>{t.printBtn}</button>
                    )}

                    <div className="checklist-box">
                      <h3>{t.checklistTitle}</h3>
                      {(activeDraft.content?.filing_checklist || []).map((item, idx) => (
                        <label key={idx} className="check-row">
                          <input type="checkbox" checked={checkedItems.includes(item)} onChange={() => toggleChecklistItem(item)} />
                          <span>{item}</span>
                        </label>
                      ))}
                      {activeDraft.case_id && (
                        <button type="button" className="btn" style={{ background: '#0f5132', color: '#fff', marginTop: '6px' }} onClick={() => handleSaveChecklist(activeDraft.case_id)}>{t.saveChecklistBtn}</button>
                      )}
                    </div>

                    {activeDraft.case_id && (
                      <div style={{ marginTop: '14px', borderTop: '1px solid #e2e8f0', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <strong>Hearings &amp; Milestones</strong>
                        {milestones.map((m) => (
                          <div key={m.id} style={{ background: '#f8fafc', padding: '8px 10px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.86rem' }}>
                            <strong>{m.title}</strong> {m.next_date ? `— ${m.next_date}` : ''}
                            {m.notes ? <div style={{ color: '#475569' }}>{m.notes}</div> : null}
                          </div>
                        ))}
                        <input placeholder={t.milestoneTitle} value={milestoneTitle} onChange={(e) => setMilestoneTitle(e.target.value)} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                        <input type="date" aria-label={t.milestoneDate} value={milestoneDate} onChange={(e) => setMilestoneDate(e.target.value)} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                        <input placeholder={t.milestoneNotes} value={milestoneNotes} onChange={(e) => setMilestoneNotes(e.target.value)} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                        <button type="button" className="btn" style={{ background: '#0369a1', color: '#fff' }} onClick={() => handleSaveMilestone(activeDraft.case_id)}>{t.saveMilestoneBtn}</button>
                      </div>
                    )}

                    {isLawyer && activeDraft.case_id && (
                      <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
                        <label style={{ fontWeight: 700, fontSize: '0.88rem' }}>{t.reviseLabel}</label>
                        <textarea rows={6} value={revisedText} onChange={(e) => setRevisedText(e.target.value)} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }} />
                        <input placeholder={t.reviseNotesPlaceholder} value={lawyerNotes} onChange={(e) => setLawyerNotes(e.target.value)} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                        <button type="button" className="btn" style={{ background: '#4338ca', color: '#fff' }} onClick={handleReviseDraft}>{t.reviseBtn}</button>
                        {activeDraft.status !== 'APPROVED' && (
                          <button type="button" className="btn btn-primary" onClick={() => handleApproveDraft(activeDraft.draft_id)}>{t.approveBtn}</button>
                        )}
                        <button type="button" className="btn" style={{ background: '#1d4ed8', color: '#fff' }} onClick={() => handleReadyForFiling(activeDraft.case_id)}>{t.readyFilingBtn}</button>
                        <input placeholder={t.courtInput} value={courtName} onChange={(e) => setCourtName(e.target.value)} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                        <input placeholder={t.refInput} value={diaryRef} onChange={(e) => setDiaryRef(e.target.value)} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                        <button type="button" className="btn" style={{ background: '#334155', color: '#fff' }} onClick={() => handleMarkFiled(activeDraft.case_id)}>{t.markFiledBtn}</button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {statusMsg && <div className="card" style={{ color: '#0f5132', fontWeight: 600 }}>{statusMsg}</div>}
      </main>
    </div>
  )
}
