# AI-Based Document Processing & Keyword Search System

A full-stack, enterprise-grade web application built to upload, process, search, and extract information from documents (PDFs, Scanned PDFs with OCR, and DOCX files). The frontend features a state-of-the-art, premium dark-mode UI with glassmorphic cards, custom animations, password indicators, and color-coded result analytics.

---

## 🚀 Key Features

* **Secure Authentication**: User registration and login flow with JWT credentials protection and security tokens.
* **Document Processing Pipeline**:
  * **Standard PDFs**: Swift text parsing and extraction.
  * **Scanned PDFs**: Intelligent OCR processing via **Tesseract OCR** optimized for handwriting recognition.
  * **DOCX Files**: Native Word Document reading and indexing.
* **Advanced Keyword Search**:
  * exact and fuzzy keyword matching algorithms.
  * Contextual paragraph extraction (highlights keyword matches in adjacent text).
  * Page-level matching details.
  * Smart confidence level ranking indicators.
* **Word Document Reports**: Export search results directly into a `.docx` report structure.
* **Premium User Experience**:
  * Modern, responsive layout (mobile & desktop compatible).
  * Dynamic file-type colors (PDF = Red, DOCX = Blue).
  * Anti-flicker credential autofill support.

---

## 🛠️ Technology Stack

### Backend
* **FastAPI** (Python framework)
* **SQLAlchemy** (Object Relational Mapper)
* **MySQL** (Relational Database)
* **PyTesseract** & **Tesseract OCR** (Image-to-text processing)
* **pdf2image** & **Poppler** (PDF rendering)

### Frontend
* **Angular 18** (Modern single-page application framework)
* **Angular Material** (Premium visual components)
* **SCSS** (Custom responsive design tokens and theme rules)

---

## 📖 Setup & Installation Instructions

For a detailed guide on how to configure and run this application on your local machine (covering Windows and Linux configurations), refer to the root setup document:

📄 **[SETUP_GUIDE.txt](./SETUP_GUIDE.txt)**

### Quick Start:

1. **MySQL Database**: Ensure a MySQL server is running and create an empty schema:
   ```sql
   CREATE DATABASE document_processing_db;
   ```

2. **Launch Backend**:
   ```bash
   cd backend
   python -m venv venv
   # Activate virtual env:
   # (Windows PowerShell): .\venv\Scripts\Activate.ps1
   # (Linux/macOS): source venv/bin/activate
   pip install -r requirements.txt
   # Copy environment variables from backend example configurations to a new '.env' file.
   uvicorn app.main:app --reload --port 8000
   ```

3. **Launch Frontend**:
   ```bash
   cd frontend
   npm install
   npm run start
   ```
   Open **`http://localhost:4200`** in your browser.
