import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface DocumentInfo {
  id: number;
  file_name: string;
  file_type: string;
  uploaded_at: string;
}

@Injectable({
  providedIn: 'root'
})
export class DocumentService {
  private http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:8000/api/documents';

  upload(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(this.API_URL + '/upload', formData);
  }

  getDocuments() {
    return this.http.get<{documents: DocumentInfo[]}>(this.API_URL);
  }

  deleteDocument(id: number) {
    return this.http.delete(`${this.API_URL}/${id}`);
  }
}
