from fastapi import APIRouter, UploadFile, File
import shutil
import os
from app.core.ocr_engine import extract_text
from app.schemas import OCRResponse  # Import the new schema

router = APIRouter()

@router.post("/extract")
async def extract_text(file: UploadFile = File(...)):
    # 1. Perform your OCR logic here
    # Example: text = perform_ocr(file)
    
    # 2. Return the data as a dictionary
    return {
        "title": "Certificate of Achievement",
        "recipient": "Jane Doe",
        "date": "27.03.2023",
        "organization": "The Reed Company"
    }
    
    # Clean up the temporary file
    if os.path.exists(file_path):
        os.remove(file_path)
        
    return {"filename": file.filename, "extracted_text": extracted_text}