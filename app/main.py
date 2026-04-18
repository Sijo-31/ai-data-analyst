from fastapi import FastAPI
from app.routes import upload
from app.routes import ai
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(upload.router)
app.include_router(ai.router)

@app.get("/")
def home():
    return {"message": "AI Data Analyst API Running"}