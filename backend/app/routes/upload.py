import os
import shutil
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status
from sqlalchemy.orm import Session
import app.config as config
from app.database.db import get_db
from app.models.user import User
from app.models.document import Document
from app.schemas.document import DocumentListResponse, DocumentResponse
from app.utils.auth import get_current_user

router = APIRouter()

ALLOWED_EXTENSIONS = {".pdf", ".docx"}

@router.post("/upload")
def upload_document(
    file: UploadFile = File(...), 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    _, ext = os.path.splitext(file.filename)
    if ext.lower() not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"Unsupported file type. Allowed: {ALLOWED_EXTENSIONS}")
    
    # Read first bytes to check size if possible, or just rely on max size limit
    # Note: For strict size limiting in FastAPI, Middleware is often used, but here we'll just read and check
    file_content = file.file.read()
    if len(file_content) > config.MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large. Max size is 100MB.")
    
    # Save file
    file_path = os.path.join(config.UPLOAD_DIR, f"{current_user.id}_{file.filename}")
    with open(file_path, "wb") as f:
        f.write(file_content)
    
    # Save to DB
    new_doc = Document(
        user_id=current_user.id,
        file_name=file.filename,
        file_path=file_path,
        file_type=ext.lower()
    )
    db.add(new_doc)
    db.commit()
    db.refresh(new_doc)
    
    return {"message": "File uploaded successfully", "document_id": new_doc.id}

@router.get("", response_model=DocumentListResponse)
def get_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    docs = db.query(Document).filter(Document.user_id == current_user.id).all()
    return {"documents": docs}

@router.delete("/{document_id}")
def delete_document(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doc = db.query(Document).filter(Document.id == document_id, Document.user_id == current_user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    
    if os.path.exists(doc.file_path):
        os.remove(doc.file_path)
        
    db.delete(doc)
    db.commit()
    return {"message": "Document deleted successfully"}
