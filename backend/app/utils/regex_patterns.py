import re
from typing import List, Dict

FILE_NUMBER_PATTERNS = [
    r"File No:\s*([A-Za-z0-9/]+)",
    r"File Number:\s*([A-Za-z0-9/]+)",
    r"Permit No:\s*([A-Za-z0-9-]+)"
]

def extract_file_numbers(text: str, page_number: int) -> List[Dict]:
    file_numbers = []
    for pattern in FILE_NUMBER_PATTERNS:
        matches = re.finditer(pattern, text, re.IGNORECASE)
        for match in matches:
            file_numbers.append({
                "file_number": match.group(1).strip(),
                "page_number": page_number
            })
    return file_numbers
