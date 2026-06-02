import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterModule,
    MatCardModule, MatInputModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule
  ],
  template: `
    <div class="auth-container">
      <!-- Animated background orbs -->
      <div class="bg-orb bg-orb--1"></div>
      <div class="bg-orb bg-orb--2"></div>
      <div class="bg-orb bg-orb--3"></div>

      <div class="auth-wrapper">
        <!-- Branding -->
        <div class="brand-section">
          <div class="brand-icon">
            <mat-icon>description</mat-icon>
          </div>
          <h1 class="brand-title">AI Document System</h1>
          <p class="brand-tagline">Intelligent PDF extraction & keyword search</p>
        </div>

        <mat-card class="auth-card">
          <mat-card-content>
            <h2 class="card-title">Create an Account</h2>
            <p class="card-subtitle">Join the AI Document System</p>

            <div *ngIf="errorMsg" class="error-msg">
              <mat-icon class="error-icon">error_outline</mat-icon>
              {{ errorMsg }}
            </div>

            <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Full Name</mat-label>
                <mat-icon matPrefix class="field-icon">person_outline</mat-icon>
                <input matInput type="text" formControlName="full_name" placeholder="John Doe" autocomplete="name">
                <mat-error *ngIf="registerForm.get('full_name')?.hasError('required')">Name is required</mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Email</mat-label>
                <mat-icon matPrefix class="field-icon">mail_outline</mat-icon>
                <input matInput type="email" formControlName="email" placeholder="you@example.com" autocomplete="email">
                <mat-error *ngIf="registerForm.get('email')?.hasError('required')">Email is required</mat-error>
                <mat-error *ngIf="registerForm.get('email')?.hasError('email')">Please enter a valid email</mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Password</mat-label>
                <mat-icon matPrefix class="field-icon">lock_outline</mat-icon>
                <input matInput [type]="hidePassword ? 'password' : 'text'" formControlName="password" autocomplete="new-password">
                <button mat-icon-button matSuffix (click)="hidePassword = !hidePassword" type="button" [attr.aria-label]="'Hide password'" [attr.aria-pressed]="hidePassword">
                  <mat-icon>{{hidePassword ? 'visibility_off' : 'visibility'}}</mat-icon>
                </button>
                <mat-error *ngIf="registerForm.get('password')?.hasError('required')">Password is required</mat-error>
                <mat-error *ngIf="registerForm.get('password')?.hasError('minlength')">Minimum 6 characters</mat-error>
              </mat-form-field>

              <!-- Password strength indicator -->
              <div class="password-strength" *ngIf="registerForm.get('password')?.value">
                <div class="strength-bars">
                  <div class="bar" [class.active]="getPasswordStrength() >= 1" [class.weak]="getPasswordStrength() === 1" [class.medium]="getPasswordStrength() === 2" [class.strong]="getPasswordStrength() >= 3"></div>
                  <div class="bar" [class.active]="getPasswordStrength() >= 2" [class.medium]="getPasswordStrength() === 2" [class.strong]="getPasswordStrength() >= 3"></div>
                  <div class="bar" [class.active]="getPasswordStrength() >= 3" [class.strong]="getPasswordStrength() >= 3"></div>
                </div>
                <span class="strength-label" [class.weak]="getPasswordStrength() === 1" [class.medium]="getPasswordStrength() === 2" [class.strong]="getPasswordStrength() >= 3">
                  {{ getPasswordStrength() === 1 ? 'Weak' : getPasswordStrength() === 2 ? 'Medium' : 'Strong' }}
                </span>
              </div>

              <button mat-flat-button color="primary" type="submit" class="full-width submit-btn" [disabled]="registerForm.invalid || isLoading">
                <span *ngIf="!isLoading" class="btn-content">
                  <mat-icon>person_add</mat-icon>
                  Create Account
                </span>
                <mat-spinner diameter="22" *ngIf="isLoading"></mat-spinner>
              </button>
            </form>

            <div class="auth-footer">
              <p>Already have an account? <a routerLink="/login">Sign in</a></p>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: var(--surface-ground);
      position: relative;
      overflow: hidden;
    }

    /* Floating background orbs */
    .bg-orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(80px);
      opacity: 0.35;
      pointer-events: none;
      animation: float 20s ease-in-out infinite;
    }
    .bg-orb--1 {
      width: 400px;
      height: 400px;
      background: #8b5cf6;
      top: -10%;
      right: -5%;
      animation-delay: 0s;
    }
    .bg-orb--2 {
      width: 350px;
      height: 350px;
      background: #3b82f6;
      bottom: -8%;
      left: -5%;
      animation-delay: -7s;
    }
    .bg-orb--3 {
      width: 250px;
      height: 250px;
      background: #06b6d4;
      top: 50%;
      left: 25%;
      animation-delay: -14s;
    }

    @keyframes float {
      0%, 100% { transform: translate(0, 0) scale(1); }
      33% { transform: translate(30px, -20px) scale(1.05); }
      66% { transform: translate(-20px, 15px) scale(0.95); }
    }

    .auth-wrapper {
      position: relative;
      z-index: 1;
      width: 100%;
      max-width: 440px;
      padding: 20px;
      animation: fadeSlideIn 0.6s ease-out;
    }

    @keyframes fadeSlideIn {
      from { opacity: 0; transform: translateY(24px); }
      to { opacity: 1; transform: translateY(0); }
    }

    /* Branding */
    .brand-section {
      text-align: center;
      margin-bottom: 28px;
    }
    .brand-icon {
      width: 64px;
      height: 64px;
      margin: 0 auto 16px;
      background: var(--accent-gradient);
      border-radius: var(--radius-lg);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 8px 30px rgba(59, 130, 246, 0.35);
      mat-icon {
        font-size: 32px;
        width: 32px;
        height: 32px;
        color: white;
      }
    }
    .brand-title {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0 0 6px;
      letter-spacing: -0.3px;
    }
    .brand-tagline {
      font-size: 0.875rem;
      color: var(--text-secondary);
      margin: 0;
    }

    /* Card */
    .auth-card {
      backdrop-filter: blur(16px);
      background: rgba(17, 22, 32, 0.85) !important;
      border: 1px solid rgba(255, 255, 255, 0.08) !important;
      border-radius: var(--radius-xl) !important;
      padding: 12px 8px;
    }

    .card-title {
      font-size: 1.35rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0 0 6px;
      text-align: center;
    }
    .card-subtitle {
      font-size: 0.875rem;
      color: var(--text-secondary);
      margin: 0 0 24px;
      text-align: center;
    }

    /* Form fields */
    .full-width {
      width: 100%;
      margin-bottom: 4px;
    }
    .field-icon {
      color: var(--text-muted) !important;
      margin-right: 4px;
    }

    /* Password strength indicator */
    .password-strength {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 16px;
      padding: 0 4px;
    }
    .strength-bars {
      display: flex;
      gap: 4px;
      flex: 1;
    }
    .bar {
      height: 4px;
      flex: 1;
      border-radius: 2px;
      background: rgba(255, 255, 255, 0.08);
      transition: background var(--transition-normal);
    }
    .bar.active.weak { background: var(--status-error); }
    .bar.active.medium { background: var(--status-warning); }
    .bar.active.strong { background: var(--status-success); }
    .strength-label {
      font-size: 0.75rem;
      font-weight: 500;
      min-width: 50px;
      text-align: right;
    }
    .strength-label.weak { color: var(--status-error); }
    .strength-label.medium { color: var(--status-warning); }
    .strength-label.strong { color: var(--status-success); }

    /* Submit button */
    .submit-btn {
      height: 48px;
      font-size: 0.95rem;
      margin-top: 8px;
    }
    .btn-content {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
      }
    }

    /* Error message */
    .error-msg {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 16px;
      background: rgba(248, 113, 113, 0.08);
      border: 1px solid rgba(248, 113, 113, 0.2);
      border-radius: var(--radius-md);
      color: var(--status-error);
      font-size: 0.875rem;
      margin-bottom: 20px;
      animation: shakeIn 0.4s ease-out;
    }
    .error-icon {
      font-size: 20px !important;
      width: 20px !important;
      height: 20px !important;
      color: var(--status-error);
    }

    @keyframes shakeIn {
      0% { transform: translateX(-8px); opacity: 0; }
      25% { transform: translateX(4px); }
      50% { transform: translateX(-2px); }
      100% { transform: translateX(0); opacity: 1; }
    }

    /* Footer */
    .auth-footer {
      text-align: center;
      margin-top: 24px;
      padding-top: 20px;
      border-top: 1px solid var(--surface-border);
      p {
        margin: 0;
        font-size: 0.875rem;
        color: var(--text-secondary);
      }
    }
  `]
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  registerForm = this.fb.group({
    full_name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  hidePassword = true;
  isLoading = false;
  errorMsg = '';

  getPasswordStrength(): number {
    const password = this.registerForm.get('password')?.value || '';
    let strength = 0;
    if (password.length >= 6) strength++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password) || /[^a-zA-Z0-9]/.test(password)) strength++;
    return strength;
  }

  onSubmit() {
    if (this.registerForm.invalid) return;

    this.isLoading = true;
    this.errorMsg = '';
    
    this.authService.register(this.registerForm.value).subscribe({
      next: () => {
        this.isLoading = false;
        // Navigate to login on successful registration
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMsg = err.error?.detail || 'Registration failed. Please try again.';
      }
    });
  }
}
