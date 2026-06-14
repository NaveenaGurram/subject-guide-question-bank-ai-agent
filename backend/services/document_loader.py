from email.mime import image

from pypdf import PdfReader
from docx import Document
from pptx import Presentation
from PIL import Image
import pytesseract


def load_image(file_path):

    image = Image.open(file_path)
    pytesseract.pytesseract.tesseract_cmd = (r"C:\Program Files\Tesseract-OCR\tesseract.exe")

    text = pytesseract.image_to_string(image)

    return text

def load_pdf(file_path):
    text = ""

    pdf = PdfReader(file_path)

    for page in pdf.pages:
        page_text = page.extract_text()
        if page_text:
            text += page_text + "\n"

    return text


def load_docx(file_path):
    doc = Document(file_path)

    text = "\n".join(
        para.text for para in doc.paragraphs
    )

    return text


def load_pptx(file_path):
    prs = Presentation(file_path)

    text = ""

    for slide in prs.slides:
        for shape in slide.shapes:
            if hasattr(shape, "text"):
                text += shape.text + "\n"

    return text