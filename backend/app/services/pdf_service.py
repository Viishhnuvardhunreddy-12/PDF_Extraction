import pypdf

def extract_text(file_path: str):
    """
    Extracts text from a normal PDF file using pypdf.
    Returns a list of dictionaries: [{'page_number': int, 'text': str}]
    """
    extracted_pages = []
    try:
        with open(file_path, "rb") as f:
            reader = pypdf.PdfReader(f)
            for page_num in range(len(reader.pages)):
                page = reader.pages[page_num]
                text = page.extract_text()
                if text:
                    extracted_pages.append({
                        "page_number": page_num + 1,
                        "text": text
                    })
    except Exception as e:
        print(f"Error extracting text from PDF {file_path}: {e}")
    return extracted_pages
