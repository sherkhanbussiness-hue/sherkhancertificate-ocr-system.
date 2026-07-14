import os
import uuid

from fastapi import APIRouter
from fastapi import File
from fastapi import UploadFile

from app.core.ocr_engine import extract_text

router = APIRouter()

UPLOAD_DIR = "app/static/uploads"

os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/extract")
async def extract_text_endpoint(file: UploadFile = File(...)):

    filename = f"{uuid.uuid4()}_{file.filename}"

    path = os.path.join(UPLOAD_DIR, filename)

    # Save uploaded file
    with open(path, "wb") as buffer:
        buffer.write(await file.read())

    print("=" * 60)
    print("Processing:", filename)

    # OCR
    text = extract_text(path)

    print(text)
    print("=" * 60)

    # Delete uploaded image
    if os.path.exists(path):
        os.remove(path)

    return {
        "filename": file.filename,
        "extracted_text": text
    }