from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from app.api.endpoints import router as api_router

app = FastAPI(title="Certificate OCR System")

# Mount static files
app.mount("/static", StaticFiles(directory="app/static"), name="static")

# Home Page
@app.get("/")
async def root():
    return FileResponse("app/static/index.html")

# API Routes
app.include_router(api_router, prefix="/api", tags=["OCR"])