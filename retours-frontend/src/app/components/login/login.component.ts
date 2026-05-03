import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { LoginRequest } from '../../models';
import { MatIconModule } from '@angular/material/icon';
@Component({
  selector: 'app-login',
  standalone: true,
 imports: [CommonModule, ReactiveFormsModule, RouterLink, MatIconModule],
  template: `
    <div class="login-container">
      <div class="login-card">
        <div class="brand-header">
          <div class="brand-icon">
            🔄
          </div>
          <h1>Système de Gestion des Retours</h1>
        </div>

        <h2>Connexion</h2>
        <div class="login-sub">Accédez à votre espace sécurisé</div>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
          <!-- Email -->
          <div class="form-group">
            <label for="email">
               Adresse email
            </label>
            <div class="input-wrapper">
             
              <input
                type="email"
                id="email"
                formControlName="email"
                class="form-control"
                [class.is-invalid]="submitted && f['email'].errors"
                placeholder="admin@retour.com"
              />
            </div>
            <div class="error-message" *ngIf="submitted && f['email'].errors">
              ⚠️
              <span *ngIf="f['email'].errors['required']">L'email est requis</span>
              <span *ngIf="f['email'].errors['email']">Format d'email invalide</span>
            </div>
          </div>

          <!-- Password -->
          <div class="form-group">
            <label for="password">
               Mot de passe
            </label>
            <div class="input-wrapper">
              
              <input
                [type]="showPassword ? 'text' : 'password'"
                id="password"
                formControlName="password"
                class="form-control"
                [class.is-invalid]="submitted && f['password'].errors"
                placeholder="••••••••"
              />
              <button type="button" class="toggle-password" (click)="togglePasswordVisibility()">
  <mat-icon>
    {{ showPassword ? 'visibility_off' : 'visibility' }}
  </mat-icon>
</button>
            </div>
            <div class="error-message" *ngIf="submitted && f['password'].errors">
              ⚠️
              <span *ngIf="f['password'].errors['required']">Le mot de passe est requis</span>
              <span *ngIf="f['password'].errors['minlength']">Au moins 6 caractères</span>
            </div>
          </div>

          <!-- Global error alert -->
          <div class="error-alert" *ngIf="error">
            ⚠️ {{ error }}
          </div>

          <!-- Submit button -->
          <button type="submit" class="btn-submit" [disabled]="loading">
            <span *ngIf="!loading"> Se connecter</span>
            <span *ngIf="loading">
              <span class="spinner"></span> Connexion...
            </span>
          </button>
        </form>

        <p class="signup-link">
           Pas encore de compte ?
          <a routerLink="/signup">Créez un ici</a>
        </p>
      </div>
    </div>
  `,
  styles: [
    `
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }

      .login-container {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 100vh;
        background: linear-gradient(145deg, #F4F7FC 0%, #EFF3F8 100%);
        padding: 1.5rem;
      }

      .login-card {
        background: #FFFFFF;
        border-radius: 2rem;
        width: 100%;
        max-width: 480px;
        padding: 2.5rem 2rem 2.8rem;
        box-shadow: 0 25px 45px -12px rgba(0, 0, 0, 0.08), 0 2px 6px rgba(0, 0, 0, 0.02);
        border: 1px solid rgba(226, 232, 240, 0.6);
        transition: all 0.3s ease;
      }

      .brand-header {
        text-align: center;
        margin-bottom: 2rem;
      }

      .brand-icon {
        background: linear-gradient(125deg, #2B3B7C 0%, #1D4ED8 100%);
        width: 64px;
        height: 64px;
        border-radius: 22px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 1.2rem auto;
        box-shadow: 0 12px 20px -8px rgba(29, 78, 216, 0.25);
        font-size: 32px;
      }

      h1 {
        font-size: 1.5rem;
        font-weight: 700;
        color: #111827;
        letter-spacing: -0.3px;
        margin-bottom: 0.2rem;
      }

      h2 {
        font-size: 1.6rem;
        font-weight: 600;
        color: #111827;
        text-align: center;
        margin: 0 0 0.3rem;
      }

      .login-sub {
        text-align: center;
        font-size: 0.85rem;
        color: #6B7280;
        margin-bottom: 1.8rem;
        font-weight: 450;
      }

      .form-group {
        margin-bottom: 1.6rem;
      }

      label {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 0.6rem;
        font-weight: 600;
        font-size: 0.85rem;
        color: #1F2937;
      }

      .input-wrapper {
        position: relative;
        display: flex;
        align-items: center;
      }

      .input-icon {
        position: absolute;
        left: 16px;
        font-size: 1rem;
        pointer-events: none;
        opacity: 0.7;
      }

      .form-control {
        width: 100%;
        padding: 0.9rem 2.8rem 0.9rem 2.8rem;
        border: 1.5px solid #E2E8F0;
        border-radius: 20px;
        font-size: 0.95rem;
        font-family: 'Inter', system-ui, sans-serif;
        background: #FFFFFF;
        color: #0F172A;
        transition: all 0.2s;
        outline: none;
        font-weight: 500;
      }

      .form-control:focus {
        border-color: #3B6EFF;
        box-shadow: 0 0 0 4px rgba(59, 110, 255, 0.12);
      }

      .form-control.is-invalid {
        border-color: #E53E3E;
        background-color: #FFF9F9;
      }

      .toggle-password {
        position: absolute;
        right: 16px;
        background: transparent;
        border: none;
        cursor: pointer;
        font-size: 1.1rem;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        opacity: 0.7;
      }

      .toggle-password:hover {
        opacity: 1;
      }

      .error-message {
        color: #E53E3E;
        font-size: 0.7rem;
        font-weight: 500;
        margin-top: 0.5rem;
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .error-alert {
        background-color: #FEF2F2;
        border-left: 4px solid #E53E3E;
        color: #B91C1C;
        padding: 0.85rem 1rem;
        border-radius: 18px;
        margin-bottom: 1.4rem;
        font-size: 0.8rem;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .btn-submit {
        width: 100%;
        padding: 0.95rem;
        background: linear-gradient(105deg, #1E2F5E 0%, #1E3A8A 100%);
        color: white;
        border: none;
        border-radius: 44px;
        font-size: 0.95rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.25s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        margin-top: 0.5rem;
      }

      .btn-submit:hover:not(:disabled) {
        background: linear-gradient(105deg, #16264c 0%, #153174 100%);
        transform: translateY(-2px);
        box-shadow: 0 12px 20px -12px rgba(30, 58, 138, 0.4);
      }

      .btn-submit:disabled {
        background: #A0AEC0;
        cursor: not-allowed;
        opacity: 0.7;
      }

      .spinner {
        width: 18px;
        height: 18px;
        border: 2px solid rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        border-top-color: white;
        animation: spin 0.65s linear infinite;
        display: inline-block;
      }

      @keyframes spin {
        to { transform: rotate(360deg); }
      }

      .signup-link {
        text-align: center;
        margin-top: 1.8rem;
        font-size: 0.85rem;
        color: #4B5563;
        border-top: 1px solid #EDF2F7;
        padding-top: 1.5rem;
      }

      .signup-link a {
        color: #2B3B7C;
        text-decoration: none;
        font-weight: 700;
      }

      .signup-link a:hover {
        color: #1D4ED8;
        text-decoration: underline;
      }

      @media (max-width: 480px) {
        .login-card {
          padding: 1.8rem 1.4rem 2rem;
        }
        h1 {
          font-size: 1.3rem;
        }
        h2 {
          font-size: 1.4rem;
        }
      }
    `
  ]
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  loading = false;
  submitted = false;
  error = '';
  showPassword = false;

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  get f() {
    return this.loginForm.controls;
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    this.submitted = true;
    this.error = '';

    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;
    const loginRequest: LoginRequest = {
      email: this.f['email'].value,
      password: this.f['password'].value
    };

    this.authService.login(loginRequest).subscribe({
      next: () => {
        const user = this.authService.getCurrentUser();
        if (user?.role === 'ADMIN') {
          this.router.navigate(['/admin']);
        } else if (user?.role === 'EMPLOYE_QUALITE') {
          this.router.navigate(['/returns']);
        } else {
          this.router.navigate(['/dashboard']);
        }
      },
      error: (err) => {
        this.error = err.error?.message || 'Email ou mot de passe incorrect';
        this.loading = false;
      }
    });
  }
}