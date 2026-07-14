Certificate OCR System

1. Project Overview

Certificate OCR System is a full-stack web application built to automate the manual, error-prone process of transcribing certificate data into a database. It was developed as part of the Generative AI & LLM Applications Internship at Teerop Pvt. Limited.

Institutions currently rely on manual data entry to record certificate details — a process that typically takes 5–10 minutes per certificate and carries a 3–5% human error rate. This system uses Optical Character Recognition (OCR), combined with an image preprocessing pipeline, to extract structured candidate and certificate data from an uploaded image or PDF in under 30 seconds, with significantly improved accuracy over raw OCR.

Users upload a certificate (JPG, PNG, TIFF, or PDF), and the system returns clean, structured JSON containing the candidate's name, certificate title, issuing organization, issue date, certificate number, and any additional detected fields — ready to be stored, searched, or piped into a downstream database.


2. Key Features


Multi-format upload — accepts JPG, PNG, TIFF images and PDF documents, with drag-and-drop support
OCR integration — text extraction powered by Tesseract OCR
Image preprocessing pipeline — grayscale conversion, adaptive thresholding, and noise reduction via OpenCV to improve recognition accuracy on real-world (non-scanned) photos
Intelligent field parsing — automatically identifies and extracts:

Candidate Name
Certificate Title
Issuing Organization
Issue Date
Certificate Number
Additional detected fields (e.g. grade, duration)



Structured JSON output — machine-readable results suitable for direct database storage or API consumption
Copy JSON — one-click copy of the extraction result to the clipboard
Real-time extraction log — results render live in the UI as they're processed
Responsive, modern frontend — clean drag-and-drop interface built with vanilla HTML/CSS/JS, no framework overhead



3. Technology Stack

TechnologyVersionPurposePython3.11+Core application languageFastAPI0.115+REST API frameworkUvicorn0.30+ASGI server for running FastAPITesseract OCR5.0+Optical character recognition enginepytesseract0.3.10+Python bindings for TesseractOpenCV4.9+Image preprocessing (grayscale, thresholding, denoising)Pillow10.0+Image loading and manipulationpdf2image1.17+Converts PDF pages into images for OCRPoppler24.0+System dependency required by pdf2imagepython-multipart0.0.9+Handles multipart form/file uploads in FastAPIpytest8.0+Automated testing frameworkHTML / CSS / JS—Frontend interface (no framework)


4. Project Structure

certificate-ocr-system/
│
├── app/
│   ├── main.py              # FastAPI app entrypoint — mounts routes, static files, templates
│   ├── endpoints.py         # API route definitions (/upload, /extract, /results, /health)
│   ├── ocr_engine.py        # Tesseract wrapper — runs OCR, returns raw text + confidence scores
│   ├── preprocessing.py     # OpenCV pipeline — grayscale, threshold, denoise, deskew
│   ├── extractor.py         # Field-parsing logic — regex/pattern matching for structured fields
│   ├── models.py            # Pydantic schemas / database models
│   └── utils.py             # File validation, helpers, shared constants
│
├── static/
│   ├── css/
│   │   └── style.css        # Frontend styling
│   └── js/
│       └── script.js        # Upload handling, drag-and-drop, API calls, result rendering
│
├── templates/
│   └── index.html           # Main web interface
│
├── tests/
│   ├── test_ocr_engine.py   # Unit tests for OCR extraction
│   ├── test_extractor.py    # Unit tests for field-parsing logic
│   └── test_endpoints.py    # API endpoint integration tests
│
├── samples/                 # Sample certificate images/PDFs for testing
├── docs/                    # Screenshots and documentation assets
│
├── requirements.txt         # Python dependencies
├── .gitignore
└── README.md

Key files:


main.py — initializes the FastAPI application, registers routers, and serves the static frontend.
ocr_engine.py — isolates all Tesseract/pytesseract logic so it can be tested independently of the API layer.
preprocessing.py — contains the OpenCV image-enhancement pipeline applied before OCR to boost accuracy on photographed (non-scanned) certificates.
extractor.py — converts raw OCR text into the structured field set (name, title, organization, date, etc.).
endpoints.py — defines all REST routes and request/response handling.



5. Setup & Installation

5.1 Install system dependencies

Tesseract OCR


Windows: Download and run the UB-Mannheim Tesseract installer, then note the install path (typically C:\Program Files\Tesseract-OCR\tesseract.exe).
macOS:


bash  brew install tesseract


Linux (Debian/Ubuntu):


bash  sudo apt update && sudo apt install tesseract-ocr

Poppler (required by pdf2image for PDF support)


Windows: Download the Poppler for Windows build and add its bin/ folder to your system PATH.
macOS:


bash  brew install poppler


Linux (Debian/Ubuntu):


bash  sudo apt install poppler-utils

5.2 Clone the repository

bashgit clone https://github.com/<your-username>/certificate-ocr-system.git
cd certificate-ocr-system

5.3 Create and activate a virtual environment

bashpython -m venv venv


Windows:


bash  venv\Scripts\activate


macOS/Linux:


bash  source venv/bin/activate

5.4 Install Python dependencies

bashpip install -r requirements.txt

5.5 Configure Tesseract path (Windows only)

If Tesseract isn't automatically found, set its path explicitly in app/ocr_engine.py:

pythonimport pytesseract
pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

5.6 Run the application

bashuvicorn app.main:app --reload

The application will be available at:


Web interface: http://127.0.0.1:8000
Interactive API docs (Swagger UI): http://127.0.0.1:8000/docs



6. Usage


Open http://127.0.0.1:8000 in your browser.
Drag and drop a certificate image or PDF onto the upload area, or click to browse and select a file.
Show Image
The drag-and-drop upload interface with live file preview before submission.
Click Extract Text. The system runs the file through preprocessing, OCR, and field extraction.
Extracted fields appear in the results panel as a structured log, along with the option to copy the full JSON output.
Show Image
Structured extraction results showing candidate name, certificate title, organization, date, and certificate number.



7. API Documentation

POST /extract

Accepts a certificate file and returns structured, extracted data.

Request: multipart/form-data

FieldTypeDescriptionfileFileCertificate image (JPG/PNG/TIFF) or PDF

Example response:

json{
  "candidate_name": "Sher Khan",
  "certificate_title": "Generative AI Fundamentals",
  "organization": "Teerop Pvt. Limited",
  "issue_date": "2026-06-14",
  "certificate_number": "TOP-2026-0417",
  "grade": "A",
  "confidence_score": 0.94
}

Show Image
Real-time extraction log displaying parsed fields as the OCR pipeline completes.

Other endpoints

MethodEndpointDescriptionGET/Serves the frontend interfaceGET/healthHealth check for uptime monitoringPOST/uploadUploads a file and returns a document IDGET/results/{id}Retrieves previously extracted resultsDELETE/documents/{id}Deletes a stored document and its results

Full interactive documentation is auto-generated by FastAPI and available at /docs when the server is running.


8. Testing

Automated tests are written with pytest and cover the OCR engine, field-extraction logic, and API endpoints.

Run the full test suite:

bashpytest

Run with a coverage report:

bashpytest --cov=app --cov-report=term-missing

Run a specific test file:

bashpytest tests/test_extractor.py


9. Future Improvements (Phase 4)

The following features are identified as advanced/bonus additions beyond the current implementation:


Database integration — persist extraction results in SQLite or PostgreSQL with full CRUD support and search
Batch processing — allow multiple certificates to be uploaded and processed in a single request
QR/barcode detection — automatically read verification QR codes or barcodes present on certificates
Handwriting recognition — extend OCR support to handwritten certificate fields
Multi-language OCR — support certificates issued in languages other than English
Excel export — allow extracted results to be exported as .xlsx for bulk record-keeping
Audit trail — log every extraction with timestamp and source file for traceability
Template matching — improve extraction accuracy by detecting known certificate layouts



License

This project was developed for the Generative AI & LLM Applications Internship at Teerop Pvt. Limited.
