from pydantic import BaseModel
from typing import List, Optional

class SearchRequest(BaseModel):
    keywords: List[str]
    document_ids: Optional[List[int]] = None
    search_type: str = "both"  # "exact", "fuzzy", "both"

class SearchResult(BaseModel):
    file_name: str
    page_number: Optional[int]
    matched_keyword: str
    matched_text: str
    confidence_score: float
    file_number: Optional[str] = None

class SearchResponse(BaseModel):
    results: List[SearchResult]
