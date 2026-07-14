from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from app.api.endpoints import router as api_router

app = FastAPI()

# Enable CORS to allow the frontend to communicate with the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount the static directory to serve your HTML, CSS, and JS
# Updated to match your folder structure: app/api/static
app.mount("/static", StaticFiles(directory="app/static"), name="static")

# Include the routes from endpoints.py
app.include_router(api_router)

@app.get("/")
def read_root():
    return {"message": "Welcome to the Certificate OCR API"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)