import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatCheckboxModule } from '@angular/material/checkbox';

import { AuthService } from '../services/auth.service';
import { DocumentService, DocumentInfo } from '../services/document.service';
import { SearchService, SearchResult } from '../services/search.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatCardModule, MatButtonModule, MatIconModule, MatTabsModule,
    MatTableModule, MatInputModule, MatSelectModule, MatChipsModule,
    MatProgressSpinnerModule, MatSnackBarModule, MatCheckboxModule
  ],
  template: `
    <div class="dashboard-shell">
      <!-- Top navigation bar -->
      <header class="top-bar">
        <div class="top-bar-inner">
          <div class="brand">
            <div class="brand-logo">
              <mat-icon>description</mat-icon>
            </div>
            <div class="brand-text">
              <h1>AI Document System</h1>
              <span class="brand-badge">Beta</span>
            </div>
          </div>
          <div class="top-bar-actions">
            <div class="user-chip">
              <div class="user-avatar">
                <mat-icon>person</mat-icon>
              </div>
            </div>
            <button mat-button class="logout-btn" (click)="logout()">
              <mat-icon>logout</mat-icon>
              <span class="logout-label">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <!-- Main content -->
      <main class="main-content">
        <mat-tab-group class="main-tabs" dynamicHeight animationDuration="300ms">
          
          <!-- Upload & Documents Tab -->
          <mat-tab>
            <ng-template mat-tab-label>
              <mat-icon class="tab-icon">folder_open</mat-icon>
              <span>Documents</span>
            </ng-template>

            <div class="tab-content">
              <!-- Upload zone -->
              <mat-card class="action-card upload-card">
                <div class="card-header-row">
                  <div class="card-header-info">
                    <div class="card-icon upload-icon-bg">
                      <mat-icon>cloud_upload</mat-icon>
                    </div>
                    <div>
                      <h2 class="card-heading">Upload Document</h2>
                      <p class="card-description">PDF, Scanned PDF, or DOCX — Max 100MB</p>
                    </div>
                  </div>
                </div>
                <mat-card-content>
                  <div class="upload-zone" (click)="fileInput.click()" 
                       (dragover)="$event.preventDefault()" 
                       (drop)="$event.preventDefault()"
                       [class.has-file]="selectedFile">
                    <input type="file" #fileInput hidden (change)="onFileSelected($event)" accept=".pdf,.docx">
                    <div class="upload-zone-inner" *ngIf="!selectedFile">
                      <mat-icon class="upload-cloud-icon">cloud_upload</mat-icon>
                      <p class="upload-cta">Click to browse or drag file here</p>
                      <p class="upload-hint">PDF, DOCX up to 100MB</p>
                    </div>
                    <div class="upload-zone-inner file-selected" *ngIf="selectedFile">
                      <mat-icon class="file-ready-icon">insert_drive_file</mat-icon>
                      <p class="file-name-display">{{ selectedFile.name }}</p>
                      <p class="file-size-display">{{ formatFileSize(selectedFile.size) }}</p>
                    </div>
                  </div>
                  <button mat-flat-button color="primary" class="upload-submit-btn" 
                          [disabled]="!selectedFile || isUploading" (click)="uploadFile()">
                    <span *ngIf="!isUploading" class="btn-content">
                      <mat-icon>upload</mat-icon> Upload Document
                    </span>
                    <mat-spinner diameter="22" *ngIf="isUploading"></mat-spinner>
                  </button>
                </mat-card-content>
              </mat-card>

              <!-- Documents list -->
              <mat-card class="data-card">
                <div class="card-header-row">
                  <div class="card-header-info">
                    <div class="card-icon docs-icon-bg">
                      <mat-icon>inventory_2</mat-icon>
                    </div>
                    <div>
                      <h2 class="card-heading">Your Documents</h2>
                      <p class="card-description">{{ documents.length }} document{{ documents.length !== 1 ? 's' : '' }} uploaded</p>
                    </div>
                  </div>
                </div>
                <mat-card-content>
                  <div class="spinner-center" *ngIf="isLoadingDocs">
                    <mat-spinner diameter="40"></mat-spinner>
                  </div>
                  <div class="table-wrapper" *ngIf="!isLoadingDocs && documents.length > 0">
                    <table mat-table [dataSource]="documents" class="mat-elevation-z1">
                      <ng-container matColumnDef="id">
                        <th mat-header-cell *matHeaderCellDef> ID </th>
                        <td mat-cell *matCellDef="let doc">
                          <span class="id-badge">{{ doc.id }}</span>
                        </td>
                      </ng-container>
                      <ng-container matColumnDef="name">
                        <th mat-header-cell *matHeaderCellDef> File Name </th>
                        <td mat-cell *matCellDef="let doc">
                          <div class="file-cell">
                            <mat-icon class="file-type-icon">insert_drive_file</mat-icon>
                            <span>{{ doc.file_name }}</span>
                          </div>
                        </td>
                      </ng-container>
                      <ng-container matColumnDef="type">
                        <th mat-header-cell *matHeaderCellDef> Type </th>
                        <td mat-cell *matCellDef="let doc">
                          <span class="type-badge" [ngClass]="doc.file_type.toLowerCase()">{{ doc.file_type | uppercase }}</span>
                        </td>
                      </ng-container>
                      <ng-container matColumnDef="date">
                        <th mat-header-cell *matHeaderCellDef> Uploaded </th>
                        <td mat-cell *matCellDef="let doc">
                          <span class="date-text">{{ doc.uploaded_at | date:'medium' }}</span>
                        </td>
                      </ng-container>
                      <ng-container matColumnDef="actions">
                        <th mat-header-cell *matHeaderCellDef> Actions </th>
                        <td mat-cell *matCellDef="let doc">
                          <button mat-icon-button color="warn" (click)="deleteDocument(doc.id)" class="delete-btn">
                            <mat-icon>delete_outline</mat-icon>
                          </button>
                        </td>
                      </ng-container>
                      <tr mat-header-row *matHeaderRowDef="docColumns"></tr>
                      <tr mat-row *matRowDef="let row; columns: docColumns;"></tr>
                    </table>
                  </div>
                  <div class="empty-state" *ngIf="!isLoadingDocs && documents.length === 0">
                    <mat-icon class="empty-icon">cloud_off</mat-icon>
                    <h3>No documents yet</h3>
                    <p>Upload your first document to get started</p>
                  </div>
                </mat-card-content>
              </mat-card>
            </div>
          </mat-tab>

          <!-- Search Tab -->
          <mat-tab>
            <ng-template mat-tab-label>
              <mat-icon class="tab-icon">search</mat-icon>
              <span>Search Keywords</span>
            </ng-template>

            <div class="tab-content">
              <mat-card class="action-card search-card">
                <div class="card-header-row">
                  <div class="card-header-info">
                    <div class="card-icon search-icon-bg">
                      <mat-icon>manage_search</mat-icon>
                    </div>
                    <div>
                      <h2 class="card-heading">Keyword Search</h2>
                      <p class="card-description">Search across all your uploaded documents</p>
                    </div>
                  </div>
                </div>
                <mat-card-content>
                  <form [formGroup]="searchForm" (ngSubmit)="performSearch()" class="search-form">
                    <mat-form-field appearance="outline" class="keyword-input">
                      <mat-label>Keywords (comma separated)</mat-label>
                      <mat-icon matPrefix class="field-icon">label</mat-icon>
                      <input matInput formControlName="keywords" placeholder="e.g. Building Permission, File No">
                    </mat-form-field>
                    
                    <mat-form-field appearance="outline" class="type-input">
                      <mat-label>Search Type</mat-label>
                      <mat-icon matPrefix class="field-icon">tune</mat-icon>
                      <mat-select formControlName="searchType">
                        <mat-option value="exact">Exact Match</mat-option>
                        <mat-option value="fuzzy">Fuzzy Match</mat-option>
                        <mat-option value="both">Both</mat-option>
                      </mat-select>
                    </mat-form-field>

                    <button mat-flat-button color="primary" type="submit" 
                            [disabled]="searchForm.invalid || isSearching" class="search-btn">
                      <span *ngIf="!isSearching" class="btn-content">
                        <mat-icon>search</mat-icon> Search
                      </span>
                      <mat-spinner diameter="22" *ngIf="isSearching"></mat-spinner>
                    </button>
                  </form>
                </mat-card-content>
              </mat-card>

              <mat-card class="data-card results-card">
                <div class="card-header-row">
                  <div class="card-header-info">
                    <div class="card-icon results-icon-bg">
                      <mat-icon>analytics</mat-icon>
                    </div>
                    <div>
                      <h2 class="card-heading">Search Results</h2>
                      <p class="card-description" *ngIf="hasSearched">{{ searchResults.length }} match{{ searchResults.length !== 1 ? 'es' : '' }} found</p>
                      <p class="card-description" *ngIf="!hasSearched">Enter keywords above to search</p>
                    </div>
                  </div>
                  <button mat-stroked-button color="primary" class="download-btn"
                          *ngIf="hasSearched && searchResults.length > 0" 
                          (click)="downloadReport()" [disabled]="isDownloading">
                    <mat-icon>download</mat-icon>
                    <span>Download Report</span>
                    <mat-spinner diameter="18" *ngIf="isDownloading" class="inline-spinner"></mat-spinner>
                  </button>
                </div>
                <mat-card-content>
                  <div class="empty-state" *ngIf="!hasSearched">
                    <mat-icon class="empty-icon">saved_search</mat-icon>
                    <h3>Ready to search</h3>
                    <p>Enter keywords above to search your documents</p>
                  </div>
                  <div class="empty-state" *ngIf="hasSearched && searchResults.length === 0">
                    <mat-icon class="empty-icon">search_off</mat-icon>
                    <h3>No matches found</h3>
                    <p>Try different keywords or use fuzzy search</p>
                  </div>
                  
                  <div class="table-wrapper" *ngIf="hasSearched && searchResults.length > 0">
                    <table mat-table [dataSource]="searchResults" class="mat-elevation-z1 results-table">
                      <ng-container matColumnDef="file">
                        <th mat-header-cell *matHeaderCellDef> File Name </th>
                        <td mat-cell *matCellDef="let res">
                          <div class="file-cell">
                            <mat-icon class="file-type-icon">insert_drive_file</mat-icon>
                            <span>{{ res.file_name }}</span>
                          </div>
                        </td>
                      </ng-container>
                      <ng-container matColumnDef="page">
                        <th mat-header-cell *matHeaderCellDef> Page </th>
                        <td mat-cell *matCellDef="let res">
                          <span class="page-badge">{{ res.page_number || 'N/A' }}</span>
                        </td>
                      </ng-container>
                      <ng-container matColumnDef="keyword">
                        <th mat-header-cell *matHeaderCellDef> Keyword </th>
                        <td mat-cell *matCellDef="let res"> <mat-chip>{{res.matched_keyword}}</mat-chip> </td>
                      </ng-container>
                      <ng-container matColumnDef="confidence">
                        <th mat-header-cell *matHeaderCellDef> Match % </th>
                        <td mat-cell *matCellDef="let res">
                          <div class="confidence-wrapper">
                            <div class="confidence-bar">
                              <div class="confidence-fill" [style.width.%]="res.confidence_score"
                                   [class.high]="res.confidence_score >= 80"
                                   [class.medium]="res.confidence_score >= 50 && res.confidence_score < 80"
                                   [class.low]="res.confidence_score < 50">
                              </div>
                            </div>
                            <span class="confidence-text">{{ res.confidence_score }}%</span>
                          </div>
                        </td>
                      </ng-container>
                      <ng-container matColumnDef="text">
                        <th mat-header-cell *matHeaderCellDef> Context </th>
                        <td mat-cell *matCellDef="let res" class="snippet-cell">
                          <span class="snippet-text">{{ res.matched_text }}</span>
                        </td>
                      </ng-container>
                      <ng-container matColumnDef="file_number">
                        <th mat-header-cell *matHeaderCellDef> File No. (Extracted) </th>
                        <td mat-cell *matCellDef="let res">
                          <span class="file-number-badge" *ngIf="res.file_number">{{ res.file_number }}</span>
                          <span class="no-data" *ngIf="!res.file_number">—</span>
                        </td>
                      </ng-container>
                      
                      <tr mat-header-row *matHeaderRowDef="resColumns"></tr>
                      <tr mat-row *matRowDef="let row; columns: resColumns;"></tr>
                    </table>
                  </div>
                </mat-card-content>
              </mat-card>
            </div>
          </mat-tab>

        </mat-tab-group>
      </main>
    </div>
  `,
  styles: [`
    /* ===== Dashboard Shell ===== */
    .dashboard-shell {
      min-height: 100vh;
      background: var(--surface-ground);
    }

    /* ===== Top Bar ===== */
    .top-bar {
      position: sticky;
      top: 0;
      z-index: 100;
      background: rgba(11, 14, 20, 0.82);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border-bottom: 1px solid var(--surface-border);
    }
    .top-bar-inner {
      max-width: 1280px;
      margin: 0 auto;
      padding: 0 28px;
      height: 64px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .brand-logo {
      width: 40px;
      height: 40px;
      background: var(--accent-gradient);
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 16px rgba(59, 130, 246, 0.3);
      mat-icon {
        color: white;
        font-size: 22px;
        width: 22px;
        height: 22px;
      }
    }
    .brand-text {
      display: flex;
      align-items: center;
      gap: 10px;
      h1 {
        margin: 0;
        font-size: 1.15rem;
        font-weight: 600;
        color: var(--text-primary);
        letter-spacing: -0.3px;
      }
    }
    .brand-badge {
      font-size: 0.65rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      padding: 2px 8px;
      border-radius: 4px;
      background: rgba(139, 92, 246, 0.15);
      color: #a78bfa;
      border: 1px solid rgba(139, 92, 246, 0.25);
    }

    .top-bar-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .user-chip {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .user-avatar {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background: rgba(96, 165, 250, 0.12);
      border: 1px solid rgba(96, 165, 250, 0.2);
      display: flex;
      align-items: center;
      justify-content: center;
      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
        color: var(--accent-primary);
      }
    }
    .logout-btn {
      color: var(--text-secondary) !important;
      font-weight: 500;
      border-radius: var(--radius-sm) !important;
      transition: background var(--transition-fast), color var(--transition-fast) !important;
      &:hover {
        color: var(--status-error) !important;
        background: rgba(248, 113, 113, 0.08) !important;
      }
    }
    .logout-label {
      margin-left: 4px;
    }

    /* ===== Main Content ===== */
    .main-content {
      max-width: 1280px;
      margin: 0 auto;
      padding: 28px;
    }

    /* Tab icons */
    .tab-icon {
      margin-right: 8px;
      font-size: 20px;
      height: 20px;
      width: 20px;
    }

    .tab-content {
      padding: 24px 0;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    /* ===== Card Shared Styles ===== */
    .card-header-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      flex-wrap: wrap;
      gap: 16px;
    }
    .card-header-info {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .card-icon {
      width: 44px;
      height: 44px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      mat-icon {
        font-size: 22px;
        width: 22px;
        height: 22px;
        color: white;
      }
    }
    .upload-icon-bg { background: linear-gradient(135deg, #3b82f6, #06b6d4); }
    .docs-icon-bg { background: linear-gradient(135deg, #8b5cf6, #a855f7); }
    .search-icon-bg { background: linear-gradient(135deg, #f59e0b, #f97316); }
    .results-icon-bg { background: linear-gradient(135deg, #10b981, #14b8a6); }

    .card-heading {
      margin: 0;
      font-size: 1.1rem;
      font-weight: 600;
      color: var(--text-primary);
    }
    .card-description {
      margin: 2px 0 0;
      font-size: 0.8rem;
      color: var(--text-secondary);
    }

    /* ===== Upload Zone ===== */
    .upload-zone {
      border: 2px dashed rgba(255, 255, 255, 0.08);
      border-radius: var(--radius-lg);
      padding: 36px 24px;
      text-align: center;
      cursor: pointer;
      transition: border-color var(--transition-normal), background var(--transition-normal);
      &:hover {
        border-color: var(--accent-primary);
        background: var(--accent-glow);
      }
      &.has-file {
        border-color: var(--status-success);
        background: rgba(52, 211, 153, 0.05);
        border-style: solid;
      }
    }
    .upload-zone-inner {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
    }
    .upload-cloud-icon {
      font-size: 44px !important;
      width: 44px !important;
      height: 44px !important;
      color: var(--text-muted);
      margin-bottom: 4px;
    }
    .upload-cta {
      font-size: 0.95rem;
      font-weight: 500;
      color: var(--text-secondary);
      margin: 0;
    }
    .upload-hint {
      font-size: 0.8rem;
      color: var(--text-muted);
      margin: 0;
    }
    .file-ready-icon {
      font-size: 40px !important;
      width: 40px !important;
      height: 40px !important;
      color: var(--status-success);
    }
    .file-name-display {
      font-size: 0.95rem;
      font-weight: 500;
      color: var(--text-primary);
      margin: 0;
      word-break: break-all;
    }
    .file-size-display {
      font-size: 0.8rem;
      color: var(--text-secondary);
      margin: 0;
    }
    .upload-submit-btn {
      width: 100%;
      height: 48px;
      margin-top: 16px;
      font-size: 0.95rem;
    }

    /* ===== Table Wrappers ===== */
    .table-wrapper {
      overflow-x: auto;
    }
    table {
      width: 100%;
    }

    .spinner-center {
      display: flex;
      justify-content: center;
      padding: 40px 0;
    }

    /* Cell styles */
    .id-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 32px;
      height: 26px;
      background: rgba(96, 165, 250, 0.08);
      border: 1px solid rgba(96, 165, 250, 0.15);
      border-radius: 6px;
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--accent-primary-light);
      padding: 0 8px;
    }
    .file-cell {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .file-type-icon {
      font-size: 18px !important;
      width: 18px !important;
      height: 18px !important;
      color: var(--text-muted);
    }
    .type-badge {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 6px;
      font-size: 0.7rem;
      font-weight: 600;
      letter-spacing: 0.5px;
      background: rgba(139, 92, 246, 0.1);
      color: #a78bfa;
      border: 1px solid rgba(139, 92, 246, 0.2);
      &.pdf {
        background: rgba(248, 113, 113, 0.1) !important;
        color: #f87171 !important;
        border: 1px solid rgba(248, 113, 113, 0.2) !important;
      }
      &.docx {
        background: rgba(96, 165, 250, 0.1) !important;
        color: #60a5fa !important;
        border: 1px solid rgba(96, 165, 250, 0.2) !important;
      }
    }
    .date-text {
      font-size: 0.825rem;
      color: var(--text-secondary);
    }
    .delete-btn {
      opacity: 0.6;
      transition: opacity var(--transition-fast), transform var(--transition-fast) !important;
      &:hover {
        opacity: 1;
      }
    }

    /* ===== Search Form ===== */
    .search-form {
      display: flex;
      gap: 16px;
      align-items: flex-start;
      flex-wrap: wrap;
    }
    .keyword-input {
      flex: 2;
      min-width: 280px;
    }
    .type-input {
      flex: 1;
      min-width: 160px;
    }
    .field-icon {
      color: var(--text-muted) !important;
      margin-right: 4px;
    }
    .search-btn {
      height: 56px;
      min-width: 140px;
      margin-bottom: 22px;
    }

    /* ===== Results ===== */
    .download-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      font-weight: 500 !important;
    }
    .inline-spinner {
      display: inline-block;
      margin-left: 8px;
    }

    .page-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 28px;
      height: 24px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid var(--surface-border);
      border-radius: 5px;
      font-size: 0.8rem;
      font-weight: 500;
      padding: 0 6px;
    }

    /* Confidence bar */
    .confidence-wrapper {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .confidence-bar {
      width: 60px;
      height: 6px;
      background: rgba(255, 255, 255, 0.06);
      border-radius: 3px;
      overflow: hidden;
    }
    .confidence-fill {
      height: 100%;
      border-radius: 3px;
      transition: width var(--transition-slow);
    }
    .confidence-fill.high { background: var(--status-success); }
    .confidence-fill.medium { background: var(--status-warning); }
    .confidence-fill.low { background: var(--status-error); }
    .confidence-text {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--text-secondary);
      min-width: 36px;
    }

    .snippet-cell {
      max-width: 450px;
    }
    .snippet-text {
      display: block;
      white-space: pre-line;
      font-style: italic;
      color: var(--text-secondary);
      font-size: 0.825rem;
      line-height: 1.45;
    }

    .file-number-badge {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 6px;
      font-size: 0.825rem;
      font-weight: 600;
      background: rgba(52, 211, 153, 0.1);
      color: var(--status-success);
      border: 1px solid rgba(52, 211, 153, 0.2);
    }
    .no-data {
      color: var(--text-muted);
    }

    /* ===== Empty State ===== */
    .empty-state {
      text-align: center;
      padding: 48px 24px;
    }
    .empty-icon {
      font-size: 52px !important;
      width: 52px !important;
      height: 52px !important;
      color: var(--text-muted);
      opacity: 0.5;
      margin-bottom: 12px;
    }
    .empty-state h3 {
      margin: 0 0 6px;
      font-size: 1.05rem;
      font-weight: 600;
      color: var(--text-secondary);
    }
    .empty-state p {
      margin: 0;
      font-size: 0.875rem;
      color: var(--text-muted);
    }

    /* ===== Responsive ===== */
    @media (max-width: 768px) {
      .main-content {
        padding: 16px;
      }
      .top-bar-inner {
        padding: 0 16px;
      }
      .logout-label {
        display: none;
      }
      .brand-badge {
        display: none;
      }
      .search-form {
        flex-direction: column;
      }
      .keyword-input, .type-input {
        min-width: 100%;
      }
      .search-btn {
        width: 100%;
      }
      .card-header-row {
        padding: 16px;
      }
    }

    /* ===== Button shared ===== */
    .btn-content {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
  `]
})
export class DashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private docService = inject(DocumentService);
  private searchService = inject(SearchService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);

  // Documents
  documents: DocumentInfo[] = [];
  isLoadingDocs = false;
  docColumns = ['id', 'name', 'type', 'date', 'actions'];
  
  // Upload
  selectedFile: File | null = null;
  isUploading = false;

  // Search
  searchForm = this.fb.group({
    keywords: ['', Validators.required],
    searchType: ['both']
  });
  searchResults: SearchResult[] = [];
  isSearching = false;
  hasSearched = false;
  isDownloading = false;
  resColumns = ['file', 'page', 'keyword', 'confidence', 'text', 'file_number'];

  ngOnInit() {
    this.loadDocuments();
  }

  logout() {
    this.authService.logout();
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  // --- Document Management ---
  loadDocuments() {
    this.isLoadingDocs = true;
    this.docService.getDocuments().subscribe({
      next: (res) => {
        this.documents = res.documents;
        this.isLoadingDocs = false;
      },
      error: () => {
        this.showToast('Failed to load documents');
        this.isLoadingDocs = false;
      }
    });
  }

  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  uploadFile() {
    if (!this.selectedFile) return;
    this.isUploading = true;
    this.docService.upload(this.selectedFile).subscribe({
      next: () => {
        this.showToast('Document uploaded successfully!');
        this.selectedFile = null;
        this.isUploading = false;
        this.loadDocuments();
      },
      error: (err) => {
        this.showToast(err.error?.detail || 'Upload failed');
        this.isUploading = false;
      }
    });
  }

  deleteDocument(id: number) {
    if (confirm('Are you sure you want to delete this document?')) {
      this.docService.deleteDocument(id).subscribe({
        next: () => {
          this.showToast('Document deleted');
          this.loadDocuments();
        },
        error: () => this.showToast('Failed to delete document')
      });
    }
  }

  // --- Search ---
  performSearch() {
    if (this.searchForm.invalid) return;

    this.isSearching = true;
    this.hasSearched = true;
    
    // Process comma separated keywords
    const keywordsStr = this.searchForm.value.keywords || '';
    const keywords = keywordsStr.split(',').map(k => k.trim()).filter(k => k.length > 0);
    
    const request = {
      keywords: keywords,
      search_type: this.searchForm.value.searchType || 'both'
    };

    this.searchService.search(request).subscribe({
      next: (res) => {
        this.searchResults = res.results;
        this.isSearching = false;
        if (this.searchResults.length === 0) {
          this.showToast('No matches found');
        }
      },
      error: () => {
        this.showToast('Search failed');
        this.isSearching = false;
      }
    });
  }

  downloadReport() {
    if (this.searchResults.length === 0) return;
    this.isDownloading = true;
    this.searchService.downloadSearchResults(this.searchResults).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Search_Results.docx';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        a.remove();
        this.isDownloading = false;
        this.showToast('Report downloaded successfully');
      },
      error: () => {
        this.isDownloading = false;
        this.showToast('Failed to download report');
      }
    });
  }

  private showToast(message: string) {
    this.snackBar.open(message, 'Close', { duration: 3000 });
  }
}
