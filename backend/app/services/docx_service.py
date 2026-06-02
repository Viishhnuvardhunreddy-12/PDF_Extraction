import docx

def extract_text(file_path: str):
    """
    Extracts text from a DOCX file using python-docx.
    Returns a list with a single dictionary representing the whole document,
    as DOCX doesn't have a strict concept of page numbers like PDF.
    """
    extracted_pages = []
    try:
        doc = docx.Document(file_path)
        full_text = []
        for para in doc.paragraphs:
            if para.text.strip():
                full_text.append(para.text)
                
        # Also extract text from tables
        for table in doc.tables:
            for row in table.rows:
                for cell in row.cells:
                    if cell.text.strip():
                        full_text.append(cell.text)
                        
        extracted_pages.append({
            "page_number": 1,
            "text": "\n".join(full_text)
        })
    except Exception as e:
        print(f"Error extracting text from DOCX {file_path}: {e}")
    return extracted_pages
