import pytesseract
from PIL import Image
import cv2
import numpy as np
import os

# Ensure this path matches your Tesseract installation
pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'

def extract_text(image_path: str):
    try:
        if not os.path.exists(image_path):
            return "Error: File not found."

        # Read the image using OpenCV
        img = cv2.imread(image_path)
        
        # Preprocessing: Convert to grayscale and apply thresholding
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        _, thresh = cv2.threshold(gray, 150, 255, cv2.THRESH_BINARY)
        
        # Convert back to PIL Image for Tesseract
        processed_img = Image.fromarray(thresh)
        
        text = pytesseract.image_to_string(processed_img)
        return text
    except Exception as e:
        return f"An error occurred: {str(e)}"