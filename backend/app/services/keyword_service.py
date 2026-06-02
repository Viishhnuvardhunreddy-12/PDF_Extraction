import re
# pyrefly: ignore [missing-import]
from rapidfuzz import fuzz

def get_context_window(text: str, match_idx: int, num_lines_before: int = 1, num_lines_after: int = 1):
    """
    Given a raw text and a character index match_idx, finds the line containing the match
    and returns a snippet with surrounding lines.
    """
    lines = text.split('\n')
    char_count = 0
    matched_line_idx = 0
    for idx, line in enumerate(lines):
        next_char_count = char_count + len(line) + 1
        if char_count <= match_idx < next_char_count:
            matched_line_idx = idx
            break
        char_count = next_char_count
        
    start_line = max(0, matched_line_idx - num_lines_before)
    end_line = min(len(lines), matched_line_idx + num_lines_after + 1)
    
    context_lines = lines[start_line:end_line]
    return "\n".join(context_lines).strip()

def search_exact(text: str, keyword: str):
    """Search for exact matches (case-insensitive) using regex."""
    pattern = re.compile(re.escape(keyword), re.IGNORECASE)
    matches = pattern.finditer(text)
    
    results = []
    for match in matches:
        snippet = get_context_window(text, match.start(), num_lines_before=2, num_lines_after=3)
        results.append({
            "matched_keyword": keyword,
            "matched_text": f"... \n{snippet}\n ...",
            "confidence_score": 100.0
        })
    return results

def search_fuzzy(text: str, keyword: str, threshold: float = 70.0):
    """Search for fuzzy matches using rapidfuzz, searching line by line to keep exact 6-line contexts."""
    lines = text.split('\n')
    results = []
    for idx, line in enumerate(lines):
        if not line.strip():
            continue
            
        score = fuzz.partial_ratio(keyword.lower(), line.lower())
        if score >= threshold:
            start_line = max(0, idx - 2)
            end_line = min(len(lines), idx + 4)
            context = "\n".join(lines[start_line:end_line]).strip()
            
            results.append({
                "matched_keyword": keyword,
                "matched_text": f"... \n{context}\n ...",
                "confidence_score": round(score, 2)
            })
    return results

def search_document(pages: list, keywords: list, search_type: str = "both"):
    """
    Search across multiple pages for given keywords.
    """
    all_results = []
    for page in pages:
        page_num = page.get("page_number", 1)
        text = page.get("text", "")
        
        for keyword in keywords:
            if search_type in ["exact", "both"]:
                exact_matches = search_exact(text, keyword)
                for match in exact_matches:
                    match["page_number"] = page_num
                    all_results.append(match)
            
            if search_type in ["fuzzy", "both"]:
                fuzzy_matches = search_fuzzy(text, keyword)
                # Filter out those already matched by exact to avoid duplicates
                if search_type == "both":
                    # Only add fuzzy matches if confidence < 100 (not exact)
                    fuzzy_matches = [m for m in fuzzy_matches if m["confidence_score"] < 100.0]
                
                for match in fuzzy_matches:
                    match["page_number"] = page_num
                    all_results.append(match)
                    
    return all_results

