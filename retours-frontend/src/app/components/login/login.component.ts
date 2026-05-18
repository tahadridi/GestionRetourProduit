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
    <div class="login-shell">
      <div class="login-aurora"></div>
      <div class="login-card">
        <div class="brand-panel">
          <div class="brand-icon">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <div class="brand-copy">
            <p class="eyebrow">Retours</p>
            <h1>Système de Gestion des Retours</h1>
            <p class="brand-sub">Connexion au portail client, qualité et administration.</p>
          </div>
        </div>

        <div class="login-header">
          <h2>Connexion</h2>
          <div class="login-sub">Accédez à votre espace sécurisé</div>
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="email">Adresse email</label>
            <div class="input-wrapper">
              <span class="input-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M4 6h16v12H4z" />
                  <path d="M4 7l8 6 8-6" />
                </svg>
              </span>
              <input
                type="email"
                id="email"
                formControlName="email"
                class="form-control"
                [class.is-invalid]="submitted && f['email'].errors"
                placeholder="admin@retour.com"
                autocomplete="email"
              />
            </div>
            <div class="error-message" *ngIf="submitted && f['email'].errors">
              <span class="error-dot">!</span>
              <span *ngIf="f['email'].errors['required']">L'email est requis</span>
              <span *ngIf="f['email'].errors['email']">Format d'email invalide</span>
            </div>
          </div>

          <div class="form-group">
            <label for="password">Mot de passe</label>
            <div class="input-wrapper">
              <span class="input-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="11" width="18" height="10" rx="2" />
                  <path d="M7 11V8a5 5 0 0 1 10 0v3" />
                </svg>
              </span>
              <input
                [type]="showPassword ? 'text' : 'password'"
                id="password"
                formControlName="password"
                class="form-control"
                [class.is-invalid]="submitted && f['password'].errors"
                placeholder="••••••••"
                autocomplete="current-password"
              />
              <button type="button" class="toggle-password" (click)="togglePasswordVisibility()" aria-label="Afficher ou masquer le mot de passe">
                <mat-icon>{{ showPassword ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
            </div>
            <div class="error-message" *ngIf="submitted && f['password'].errors">
              <span class="error-dot">!</span>
              <span *ngIf="f['password'].errors['required']">Le mot de passe est requis</span>
              <span *ngIf="f['password'].errors['minlength']">Au moins 6 caractères</span>
            </div>
          </div>

          <div class="error-alert" *ngIf="error">
            <span class="error-dot alert">!</span>
            <span>{{ error }}</span>
          </div>

          <button type="submit" class="btn-submit" [disabled]="loading">
            <span *ngIf="!loading">Se connecter</span>
            <span *ngIf="loading" class="submit-loading">
              <span class="spinner"></span>
              Connexion...
            </span>
          </button>
        </form>

        <p class="signup-link">
          Pas encore de compte ?
          <a routerLink="/signup">Créez-en un ici</a>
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

      :host {
        display: block;
        min-height: 100vh;
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        color: #0f172a;
      }

      .login-shell {
        position: relative;
        min-height: 100vh;
        display: flex;
        justify-content: center;
        align-items: center;
        overflow: hidden;
        padding: 1.5rem;
        background:
          radial-gradient(circle at top left, rgba(37, 99, 235, 0.14), transparent 32%),
          radial-gradient(circle at right bottom, rgba(0, 0, 139, 0.12), transparent 34%),
          linear-gradient(145deg, #f8fafc 0%, #eef2ff 100%);
      }

      .login-aurora {
        position: absolute;
        inset: auto auto 10% -8%;
        width: 300px;
        height: 300px;
        border-radius: 50%;
        background: rgba(30, 58, 138, 0.08);
        filter: blur(18px);
        pointer-events: none;
      }

      .login-card {
        position: relative;
        background: #FFFFFF;
        border-radius: 24px;
        width: 100%;
        max-width: 520px;
        padding: 2rem;
        box-shadow: 0 28px 70px -24px rgba(15, 23, 42, 0.32), 0 8px 24px -16px rgba(30, 64, 175, 0.2);
        border: 1px solid rgba(226, 232, 240, 0.9);
        backdrop-filter: blur(8px);
      }

      .brand-panel {
        display: flex;
        align-items: center;
        gap: 1rem;
        margin-bottom: 1.5rem;
        padding: 1rem;
        border-radius: 18px;
        background: linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 100%);
        color: white;
        box-shadow: inset 0 1px 0 rgba(255,255,255,0.12);
      }

      .brand-icon {
        width: 56px;
        height: 56px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        background: rgba(255, 255, 255, 0.14);
        color: white;
      }

      .brand-copy {
        min-width: 0;
      }

      .eyebrow {
        margin: 0 0 0.25rem;
        font-size: 0.72rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.14em;
        color: rgba(255, 255, 255, 0.7);
      }

      h1 {
        font-size: 1.2rem;
        font-weight: 700;
        color: #ffffff;
        letter-spacing: -0.04em;
        margin: 0;
        line-height: 1.2;
      }

      .brand-sub {
        margin: 0.35rem 0 0;
        font-size: 0.88rem;
        line-height: 1.45;
        color: rgba(255, 255, 255, 0.82);
      }

      .login-header {
        text-align: center;
        margin-bottom: 1.5rem;
      }

      h2 {
        font-size: 1.75rem;
        font-weight: 600;
        color: #0f172a;
        letter-spacing: -0.05em;
        margin: 0;
      }

      .login-sub {
        text-align: center;
        font-size: 0.92rem;
        color: #64748b;
        margin-top: 0.35rem;
      }

      .form-group {
        margin-bottom: 1.3rem;
      }

      label {
        display: inline-flex;
        margin-bottom: 0.55rem;
        font-weight: 600;
        font-size: 0.86rem;
        color: #1e293b;
      }

      .input-wrapper {
        position: relative;
        display: flex;
        align-items: center;
      }

      .input-icon {
        position: absolute;
        left: 16px;
        pointer-events: none;
        opacity: 0.75;
        color: #64748b;
      }

      .form-control {
        width: 100%;
        padding: 0.95rem 2.85rem 0.95rem 2.85rem;
        border: 1.5px solid #E2E8F0;
        border-radius: 14px;
        font-size: 0.95rem;
        font-family: inherit;
        background: #FFFFFF;
        color: #0F172A;
        transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
        outline: none;
        font-weight: 500;
      }

      .form-control:focus {
        border-color: #1d4ed8;
        box-shadow: 0 0 0 4px rgba(29, 78, 216, 0.12);
        transform: translateY(-1px);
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

      .toggle-password mat-icon {
        font-size: 1.15rem;
        width: 1.15rem;
        height: 1.15rem;
        line-height: 1;
      }

      .error-message {
        color: #E53E3E;
        font-size: 0.78rem;
        font-weight: 500;
        margin-top: 0.5rem;
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .error-dot {
        width: 16px;
        height: 16px;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: rgba(229, 62, 62, 0.1);
        color: #dc2626;
        font-size: 11px;
        font-weight: 700;
        flex-shrink: 0;
      }

      .error-dot.alert {
        background: rgba(220, 38, 38, 0.12);
      }

      .error-alert {
        background: #FEF2F2;
        border: 1px solid #FECACA;
        color: #991B1B;
        padding: 0.9rem 1rem;
        border-radius: 14px;
        margin-bottom: 1.1rem;
        font-size: 0.84rem;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .btn-submit {
        width: 100%;
        padding: 0.98rem 1rem;
        background: linear-gradient(105deg, #00008B 0%, #1D4ED8 100%);
        color: white;
        border: none;
        border-radius: 14px;
        font-size: 0.95rem;
        font-weight: 600;
        cursor: pointer;
        transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        margin-top: 0.25rem;
        box-shadow: 0 14px 24px -16px rgba(30, 58, 138, 0.6);
      }

      .btn-submit:hover:not(:disabled) {
        background: linear-gradient(105deg, #000066 0%, #1e40af 100%);
        transform: translateY(-2px);
        box-shadow: 0 18px 30px -18px rgba(30, 58, 138, 0.65);
      }

      .btn-submit:disabled {
        background: #94a3b8;
        cursor: not-allowed;
        opacity: 0.7;
        box-shadow: none;
      }

      .submit-loading {
        display: inline-flex;
        align-items: center;
        gap: 10px;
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
        margin-top: 1.5rem;
        font-size: 0.88rem;
        color: #475569;
        border-top: 1px solid #E2E8F0;
        padding-top: 1.25rem;
      }

      .signup-link a {
        color: #00008B;
        text-decoration: none;
        font-weight: 700;
      }

      .signup-link a:hover {
        color: #1D4ED8;
        text-decoration: underline;
      }

      @media (max-width: 480px) {
        .login-shell {
          padding: 1rem;
        }

        .login-card {
          padding: 1.25rem;
          border-radius: 18px;
        }

        .brand-panel {
          align-items: flex-start;
          padding: 0.9rem;
        }

        .brand-icon {
          width: 48px;
          height: 48px;
        }

        h1 {
          font-size: 1.05rem;
        }

        h2 {
          font-size: 1.4rem;
        }

        .brand-sub {
          font-size: 0.82rem;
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