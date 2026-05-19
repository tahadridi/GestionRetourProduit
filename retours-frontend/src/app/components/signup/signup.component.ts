import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="signup-shell">
      <div class="signup-aurora"></div>
      <div class="signup-card">
        <div class="brand-panel">
          <div class="brand-icon">
            <i class="fas fa-user-plus"></i>
          </div>
          <div class="brand-copy">
            <p class="eyebrow">Retours</p>
            <h1>Système de Gestion des Retours</h1>
            <p class="brand-sub">Créez un accès sécurisé à la plateforme.</p>
          </div>
        </div>

        <div class="signup-header">
          <h2>Inscription</h2>
          <div class="signup-sub">Rejoignez notre plateforme sécurisée</div>
        </div>

        <form [formGroup]="signupForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="nom">Nom complet</label>
            <div class="input-wrapper">
              <i class="fas fa-user input-icon"></i>
              <input
                type="text"
                id="nom"
                formControlName="nom"
                class="form-control"
                [class.is-invalid]="submitted && signupForm.get('nom')?.errors"
                placeholder="Jean Dupont"
                autocomplete="name"
              />
            </div>
            <div class="error-message" *ngIf="submitted && signupForm.get('nom')?.errors">
              <span class="error-dot">!</span>
              <span>Le nom complet est requis</span>
            </div>
          </div>

          <div class="form-group">
            <label for="email">Email professionnel</label>
            <div class="input-wrapper">
              <i class="fas fa-envelope input-icon"></i>
              <input
                type="email"
                id="email"
                formControlName="email"
                class="form-control"
                [class.is-invalid]="submitted && signupForm.get('email')?.errors"
                placeholder="jean.dupont@entreprise.com"
                autocomplete="email"
              />
            </div>
            <div class="error-message" *ngIf="submitted && signupForm.get('email')?.errors">
              <span class="error-dot">!</span>
              <span *ngIf="signupForm.get('email')?.errors?.['required']">L'email est requis</span>
              <span *ngIf="signupForm.get('email')?.errors?.['email']">Email invalide</span>
            </div>
          </div>

          <div class="form-group">
            <label for="role">Rôle</label>
            <div class="input-wrapper">
              <i class="fas fa-tag input-icon"></i>
              <select
                id="role"
                formControlName="role"
                class="form-control"
                [class.is-invalid]="submitted && signupForm.get('role')?.errors"
              >
                <option value="" disabled>Sélectionnez un rôle</option>
                <option value="CLIENT">Client</option>
                <option value="EMPLOYE_QUALITE">Employé Qualité</option>
                <option value="ADMIN">Administrateur</option>
              </select>
            </div>
            <div class="error-message" *ngIf="submitted && signupForm.get('role')?.errors">
              <span class="error-dot">!</span>
              <span>Le rôle est requis</span>
            </div>
          </div>

          <div class="form-group">
            <label for="password">Mot de passe</label>
            <div class="input-wrapper">
              <i class="fas fa-lock input-icon"></i>
              <input
                [type]="showPassword ? 'text' : 'password'"
                id="password"
                formControlName="password"
                class="form-control"
                [class.is-invalid]="submitted && signupForm.get('password')?.errors"
                placeholder="••••••••"
                autocomplete="new-password"
              />
              <button type="button" class="toggle-password" (click)="togglePasswordVisibility()" aria-label="Afficher ou masquer le mot de passe">
                <i class="fas" [class.fa-eye]="showPassword" [class.fa-eye-slash]="!showPassword"></i>
              </button>
            </div>
            <div class="error-message" *ngIf="submitted && signupForm.get('password')?.errors">
              <span class="error-dot">!</span>
              <span *ngIf="signupForm.get('password')?.errors?.['required']">Le mot de passe est requis</span>
              <span *ngIf="signupForm.get('password')?.errors?.['minlength']">Au moins 6 caractères</span>
            </div>
          </div>

          <button type="submit" class="btn-submit" [disabled]="loading">
            <i class="fas fa-user-check"></i>
            <span *ngIf="!loading">Créer mon compte</span>
            <span *ngIf="loading" class="submit-loading">
              <span class="spinner"></span> Inscription...
            </span>
          </button>
        </form>

        <p class="login-link">
          <i class="fas fa-sign-in-alt"></i> Déjà inscrit ?
          <a routerLink="/login">Connectez-vous ici</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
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

    .signup-shell {
      position: relative;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      padding: 1.5rem;
      overflow: hidden;
      background:
        radial-gradient(circle at top left, rgba(37, 99, 235, 0.14), transparent 32%),
        radial-gradient(circle at right bottom, rgba(0, 0, 139, 0.12), transparent 34%),
        linear-gradient(145deg, #f8fafc 0%, #eef2ff 100%);
    }

    .signup-aurora {
      position: absolute;
      inset: auto -6% 8% auto;
      width: 280px;
      height: 280px;
      border-radius: 50%;
      background: rgba(30, 58, 138, 0.08);
      filter: blur(18px);
      pointer-events: none;
    }

    .signup-card {
      position: relative;
      background: #FFFFFF;
      border-radius: 24px;
      width: 100%;
      max-width: 500px;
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
    }

    .brand-icon i {
      font-size: 26px;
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

    .signup-header {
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

    .signup-sub {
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
      color: #64748b;
      font-size: 0.98rem;
      pointer-events: none;
      opacity: 0.8;
    }

    .form-control {
      width: 100%;
      padding: 0.95rem 2.85rem 0.95rem 2.7rem;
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

    select.form-control {
      appearance: none;
      cursor: pointer;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 1rem center;
      background-size: 1.2rem;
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
      color: #94A3B8;
      font-size: 1rem;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      transition: color 0.2s ease;
    }

    .toggle-password:hover {
      color: #1d4ed8;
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

    .login-link {
      text-align: center;
      margin-top: 1.5rem;
      font-size: 0.88rem;
      color: #475569;
      border-top: 1px solid #E2E8F0;
      padding-top: 1.25rem;
    }

    .login-link a {
      color: #00008B;
      text-decoration: none;
      font-weight: 700;
      transition: all 0.2s;
      margin-left: 4px;
    }

    .login-link a:hover {
      color: #1D4ED8;
      text-decoration: underline;
    }

    @media (max-width: 480px) {
      .signup-shell {
        padding: 1rem;
      }

      .signup-card {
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

      .form-control {
        padding: 0.85rem 2.6rem 0.85rem 2.6rem;
      }
    }
  `]
})
export class SignupComponent {
  signupForm: FormGroup;
  submitted = false;
  loading = false;
  showPassword = false;  // for eye toggle

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private toastService: ToastService
  ) {
    this.signupForm = this.fb.group({
      nom: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      role: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {
    this.submitted = true;
    if (this.signupForm.invalid) return;

    this.loading = true;
    const { nom, email, role, password } = this.signupForm.value;

    this.http.post<any>(`${environment.apiBaseUrl}/api/auth/signup`, {
      nom,
      email,
      role,
      password
    }).subscribe({
      next: (response) => {
        this.loading = false;
        this.toastService.success(response.message || 'Compte créé avec succès ! Redirection vers la connexion...');
        setTimeout(() => this.router.navigate(['/login']), 2000);
      },
      error: (error) => {
        this.loading = false;
        const message = error.error?.message || "Échec de l'inscription. Veuillez réessayer.";
        this.toastService.error(message);
      }
    });
  }
}