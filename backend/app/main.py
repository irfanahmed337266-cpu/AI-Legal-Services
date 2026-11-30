from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, cases, drafts, workflow

app = FastAPI(
    title="Pakistan Free AI Legal Services",
    version="0.2.0",
    description="Lawyer-supervised Family Law, 22-A/22-B FIR & Private Complaint preparation and workflow platform."
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(cases.router)
app.include_router(drafts.router)
app.include_router(workflow.router)


@app.get("/")
def root():
    return {
        "project": "Pakistan Free AI Legal Services",
        "status": "development",
        "message": "API is running"
    }


@app.get("/health")
def health():
    return {"status": "ok"}
