import os
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.db import get_db
from app.models.user import User
from app.models.document import Document
from app.models.search_history import SearchHistory
from app.schemas.search import SearchRequest, SearchResponse, SearchResult
from app.utils.auth import get_current_user
from app.utils.regex_patterns import extract_file_numbers
from app.services import pdf_service, ocr_service, docx_service, keyword_service
from fastapi.responses import FileResponse
from docx import Document as DocxDocument
import tempfile

router = APIRouter()

@router.post("/search", response_model=SearchResponse)
def search_documents(
    request: SearchRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not request.keywords:
        raise HTTPException(status_code=400, detail="Keywords list cannot be empty")
        
    # Get documents to search
    query = db.query(Document).filter(Document.user_id == current_user.id)
    if request.document_ids:
        query = query.filter(Document.id.in_(request.document_ids))
    documents = query.all()
    
    if not documents:
        return {"results": []}
        
    # Log search history
    for kw in request.keywords:
        sh = SearchHistory(user_id=current_user.id, keyword_searched=kw)
        db.add(sh)
    db.commit()

    all_results = []
    
    for doc in documents:
        if not os.path.exists(doc.file_path):
            continue
            
        pages = []
        
        # Extract text based on file type
        if doc.file_type == ".pdf":
            pages = pdf_service.extract_text(doc.file_path)
            
            # Check if PDF is empty/scanned (no text extracted or very little text)
            total_text = "".join([p.get("text", "").strip() for p in pages])
            if len(total_text) < 50:
                print(f"PDF {doc.file_name} seems to be scanned, using OCR...")
                pages = ocr_service.extract_text_ocr(doc.file_path)
                
        elif doc.file_type == ".docx":
            pages = docx_service.extract_text(doc.file_path)
            
        # Search keywords
        if pages:
            doc_results = keyword_service.search_document(pages, request.keywords, request.search_type)
            
            # Format results
            for res in doc_results:
                search_res = SearchResult(
                    file_name=doc.file_name,
                    page_number=res.get("page_number"),
                    matched_keyword=res.get("matched_keyword"),
                    matched_text=res.get("matched_text"),
                    confidence_score=res.get("confidence_score")
                )
                
                # Check for file numbers in that page
                page_text = next((p.get("text", "") for p in pages if p.get("page_number") == search_res.page_number), "")
                file_nums = extract_file_numbers(page_text, search_res.page_number)
                if file_nums:
                    search_res.file_number = file_nums[0].get("file_number")
                    
                all_results.append(search_res)
                
    return {"results": all_results}

@router.post("/search/download")
def download_search_results(
    results: list[SearchResult],
    current_user: User = Depends(get_current_user)
):
    if not results:
        raise HTTPException(status_code=400, detail="No results to download")

    doc = DocxDocument()
    doc.add_heading('Search Results Report', 0)
    
    for i, res in enumerate(results):
        doc.add_heading(f"Result {i+1}: {res.file_name}", level=1)
        doc.add_paragraph(f"Keyword Matched: {res.matched_keyword}")
        if res.page_number:
            doc.add_paragraph(f"Page Number: {res.page_number}")
        if res.file_number:
            doc.add_paragraph(f"Detected File No: {res.file_number}")
        doc.add_paragraph(f"Confidence Score: {res.confidence_score}%")
        
        p = doc.add_paragraph("Context Text:\n")
        p.add_run(res.matched_text).italic = True
        
        doc.add_page_break()

    # Save to temp file
    temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=".docx")
    doc.save(temp_file.name)
    temp_file.close()

    return FileResponse(
        temp_file.name, 
        media_type='application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        filename="Search_Results.docx"
    )
