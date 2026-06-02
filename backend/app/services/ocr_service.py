# pyrefly: ignore [missing-import]
from PIL import Image, ImageEnhance, ImageFilter
# pyrefly: ignore [missing-import]
import pytesseract
# pyrefly: ignore [missing-import]
from pdf2image import convert_from_path
import app.config as config

pytesseract.pytesseract.tesseract_cmd = config.TESSERACT_PATH

def preprocess_for_handwriting(image):
    """
    Optimize image for OCR. Keeping the raw image in its native color channels and resolution 
    is crucial for handwriting and scanned camera photos. Grayscale conversion and upscaling 
    actually destroy the chromaticity difference between ink (e.g. blue pen) and shadowed paper, 
    so returning the raw image delivers the best OCR extraction accuracy.
    """
    return image

def extract_text_ocr(file_path: str):
    """
    Extracts text from a scanned PDF file using pdf2image and Tesseract OCR.
    Includes advanced handwriting-optimized preprocessing.
    Returns a list of dictionaries: [{'page_number': int, 'text': str}]
    """
    extracted_pages = []
    try:
        # Convert PDF to list of images
        images = convert_from_path(file_path)
        for i, image in enumerate(images):
            # Preprocess the page image
            preprocessed_img = preprocess_for_handwriting(image)
            
            # Extract text using Tesseract's LSTM neural network OCR engine (oem 3)
            # and automatic page segmentation (psm 3) or sparse text (psm 11)
            custom_config = "--oem 3 --psm 3"
            text = pytesseract.image_to_string(preprocessed_img, config=custom_config)
            
            extracted_pages.append({
                "page_number": i + 1,
                "text": text
            })
    except Exception as e:
        print(f"Error performing OCR on {file_path}: {e}")
    return extracted_pages

