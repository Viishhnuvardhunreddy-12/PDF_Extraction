import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface SearchResult {
  file_name: string;
  page_number: number | null;
  matched_keyword: string;
  matched_text: string;
  confidence_score: number;
  file_number: string | null;
}

export interface SearchRequest {
  keywords: string[];
  document_ids?: number[];
  search_type: string;
}

@Injectable({
  providedIn: 'root'
})
export class SearchService {
  private http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:8000/api/search';

  search(request: SearchRequest) {
    return this.http.post<{results: SearchResult[]}>(this.API_URL, request);
  }

  downloadSearchResults(results: SearchResult[]) {
    return this.http.post(this.API_URL + '/download', results, { responseType: 'blob' });
  }
}
