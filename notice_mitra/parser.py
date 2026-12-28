
"""Helpers for reading uploaded PDF notices."""
from pypdf import PdfReader


def extract_pdf_text(file_object):
    try:
        reader = PdfReader(file_object)
        pages = [page.extract_text() or "" for page in reader.pages]
        text = "\n".join(pages).strip()
    except Exception as exc:
        raise ValueError("We couldn't read this PDF. Please try another PDF or paste its text.") from exc
    if not text:
        raise ValueError("This PDF has no selectable text. Scanned PDF OCR is not enabled; please paste its text.")
    return text
