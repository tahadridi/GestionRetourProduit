import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', canActivate: [AuthGuard], data: { roles: ['CLIENT'] }, component: LoginComponent },
  { path: 'returns', canActivate: [AuthGuard], data: { roles: ['EMPLOYE_QUALITE'] }, component: LoginComponent },
  { path: 'admin', canActivate: [AuthGuard], data: { roles: ['ADMIN'] }, component: LoginComponent },
  { path: '**', redirectTo: '/login' }
];
