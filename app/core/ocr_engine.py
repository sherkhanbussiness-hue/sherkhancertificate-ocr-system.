import cv2
import pytesseract
from PIL import Image

pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"


def extract_text(path: str) -> str:

    print("Reading image:", path)

    img = cv2.imread(path)

    if img is None:
        print("Could not read image.")
        return "Could not read image."

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    _, thresh = cv2.threshold(
        gray,
        0,
        255,
        cv2.THRESH_BINARY + cv2.THRESH_OTSU
    )

    text = pytesseract.image_to_string(
        Image.fromarray(thresh),
        config="--oem 3 --psm 6"
    )

    print("OCR TEXT:")
    print(text)

    return text.strip()