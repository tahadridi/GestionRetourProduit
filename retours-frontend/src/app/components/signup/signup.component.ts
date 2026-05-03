import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="signup-container">
      <div class="signup-card">
        <div class="brand-header">
          <div class="brand-icon">
            <i class="fas fa-user-plus"></i>
          </div>
          <h1>Système de Gestion des Retours</h1>
          
        </div>

        <h2>Inscription</h2>
        <div class="signup-sub">Rejoignez notre plateforme sécurisée</div>

        <form [formGroup]="signupForm" (ngSubmit)="onSubmit()">
          <!-- Nom complet -->
          <div class="form-group">
            <label for="nom">
              <i class="fas fa-user"></i> Nom complet
            </label>
            <div class="input-wrapper">
              <i class="fas fa-user input-icon"></i>
              <input
                type="text"
                id="nom"
                formControlName="nom"
                class="form-control"
                [class.is-invalid]="submitted && signupForm.get('nom')?.errors"
                placeholder="Jean Dupont"
              />
            </div>
            <div class="error-message" *ngIf="submitted && signupForm.get('nom')?.errors">
              <i class="fas fa-exclamation-circle"></i>
              <span>Le nom complet est requis</span>
            </div>
          </div>

          <!-- Email -->
          <div class="form-group">
            <label for="email">
              <i class="fas fa-envelope"></i> Email professionnel
            </label>
            <div class="input-wrapper">
              <i class="fas fa-envelope input-icon"></i>
              <input
                type="email"
                id="email"
                formControlName="email"
                class="form-control"
                [class.is-invalid]="submitted && signupForm.get('email')?.errors"
                placeholder="jean.dupont@entreprise.com"
              />
            </div>
            <div class="error-message" *ngIf="submitted && signupForm.get('email')?.errors">
              <i class="fas fa-exclamation-circle"></i>
              <span *ngIf="signupForm.get('email')?.errors?.['required']">L'email est requis</span>
              <span *ngIf="signupForm.get('email')?.errors?.['email']">Email invalide</span>
            </div>
          </div>

          <!-- Rôle -->
          <div class="form-group">
            <label for="role">
              <i class="fas fa-briefcase"></i> Rôle
            </label>
            <div class="input-wrapper">
              <i class="fas fa-tag input-icon"></i>
              <select
                id="role"
                formControlName="role"
                class="form-control"
                [class.is-invalid]="submitted && signupForm.get('role')?.errors"
              >
                <option value="" disabled selected>Sélectionnez un rôle</option>
                <option value="CLIENT">Client</option>
                <option value="EMPLOYE_QUALITE">Employé Qualité</option>
                <option value="ADMIN">Administrateur</option>
              </select>
            </div>
            <div class="error-message" *ngIf="submitted && signupForm.get('role')?.errors">
              <i class="fas fa-exclamation-circle"></i>
              <span>Le rôle est requis</span>
            </div>
          </div>

          <!-- Mot de passe avec œil -->
          <div class="form-group">
            <label for="password">
              <i class="fas fa-key"></i> Mot de passe
            </label>
            <div class="input-wrapper">
              <i class="fas fa-lock input-icon"></i>
              <input
                [type]="showPassword ? 'text' : 'password'"
                id="password"
                formControlName="password"
                class="form-control"
                [class.is-invalid]="submitted && signupForm.get('password')?.errors"
                placeholder="••••••••"
              />
              <button type="button" class="toggle-password" (click)="togglePasswordVisibility()">
                <i class="fas" [class.fa-eye]="showPassword" [class.fa-eye-slash]="!showPassword"></i>
              </button>
            </div>
            <div class="error-message" *ngIf="submitted && signupForm.get('password')?.errors">
              <i class="fas fa-exclamation-circle"></i>
              <span *ngIf="signupForm.get('password')?.errors?.['required']">Le mot de passe est requis</span>
              <span *ngIf="signupForm.get('password')?.errors?.['minlength']">Au moins 6 caractères</span>
            </div>
          </div>

          <!-- Bouton d'inscription -->
          <button type="submit" class="btn-submit" [disabled]="loading">
            <i class="fas fa-user-check"></i>
            <span *ngIf="!loading">Créer mon compte</span>
            <span *ngIf="loading">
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
      font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(145deg, #F4F7FC 0%, #EFF3F8 100%);
      min-height: 100vh;
    }

    .signup-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      padding: 1.5rem;
    }

    .signup-card {
      background: #FFFFFF;
      border-radius: 2rem;
      width: 100%;
      max-width: 500px;
      padding: 2.5rem 2rem 2.8rem;
      box-shadow: 0 20px 35px -12px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.02);
      border: 1px solid #F3F4F6;
      transition: all 0.3s ease;
    }

    .brand-header {
      text-align: center;
      margin-bottom: 1.75rem;
    }

    .brand-icon {
      background: linear-gradient(135deg, #2563EB 0%, #1E40AF 100%);
      width: 56px;
      height: 56px;
      border-radius: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1rem auto;
      box-shadow: 0 8px 18px rgba(37, 99, 235, 0.12);
    }

    .brand-icon i {
      font-size: 28px;
      color: white;
    }

    h1 {
      font-size: 1.5rem;
      font-weight: 700;
      color: #1F2937;
      letter-spacing: -0.3px;
      margin-bottom: 0.25rem;
    }

    .subhead {
      font-size: 0.85rem;
      font-weight: 500;
      color: #4B5563;
      background: #F3F4F6;
      display: inline-block;
      padding: 0.2rem 0.9rem;
      border-radius: 40px;
    }

    h2 {
      font-size: 1.6rem;
      font-weight: 600;
      color: #1F2937;
      text-align: center;
      margin: 0.5rem 0 0.2rem;
    }

    .signup-sub {
      text-align: center;
      font-size: 0.85rem;
      color: #6B7280;
      margin-bottom: 1.8rem;
      font-weight: 450;
    }

    /* Form */
    .form-group {
      margin-bottom: 1.5rem;
    }

    label {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 0.5rem;
      font-weight: 600;
      font-size: 0.85rem;
      color: #1F2937;
    }

    label i {
      color: #5D6F88;
      font-size: 0.8rem;
    }

    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }

    .input-icon {
      position: absolute;
      left: 14px;
      color: #9CA3AF;
      font-size: 1rem;
      pointer-events: none;
    }

    .form-control {
      width: 100%;
      padding: 0.85rem 2.8rem 0.85rem 2.6rem;
      border: 1.5px solid #E2E8F0;
      border-radius: 16px;
      font-size: 0.95rem;
      font-family: 'Inter', sans-serif;
      background: #FFFFFF;
      color: #0F172A;
      transition: all 0.2s;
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
      color: #94A3B8;
      font-size: 1.1rem;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      transition: color 0.2s;
    }

    .toggle-password:hover {
      color: #1D4ED8;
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
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.02);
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

    .login-link {
      text-align: center;
      margin-top: 1.8rem;
      font-size: 0.85rem;
      color: #4B5563;
      border-top: 1px solid #EDF2F7;
      padding-top: 1.5rem;
    }

    .login-link a {
      color: #2B3B7C;
      text-decoration: none;
      font-weight: 700;
      transition: all 0.2s;
      margin-left: 4px;
    }

    .login-link a:hover {
      color: #1D4ED8;
      text-decoration: underline;
    }

    /* Responsive */
    @media (max-width: 480px) {
      .signup-card {
        padding: 1.8rem 1.4rem 2rem;
      }
      h1 {
        font-size: 1.3rem;
      }
      h2 {
        font-size: 1.4rem;
      }
      .form-control {
        padding: 0.8rem 2.5rem 0.8rem 2.5rem;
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

    this.http.post<any>('http://localhost:8080/api/auth/signup', {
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