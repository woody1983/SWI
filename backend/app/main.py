from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import admin, agent, dashboard, skus

app = FastAPI(title="SWI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(dashboard.router, prefix="/api/dashboard", tags=["dashboard"])
app.include_router(skus.router, prefix="/api/skus", tags=["skus"])
app.include_router(admin.router, prefix="/api/admin", tags=["admin"])
app.include_router(agent.router, prefix="/api/agent", tags=["agent"])


@app.get("/health")
def health():
    return {"status": "ok"}
