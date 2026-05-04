import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ToastService } from '../services/toast.service';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';
import { NgZone } from '@angular/core';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(
    private toastService: ToastService,
    private authService: AuthService,
    private router: Router,
    private ngZone: NgZone
  ) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        let errorMessage = 'Une erreur est survenue';

        if (error.error instanceof ErrorEvent) {
          errorMessage = error.error.message;
        } else {
          if (error.status === 401) {
            this.ngZone.run(() => {
              this.authService.logout();
              this.router.navigate(['/login']);
            });
            errorMessage = 'Votre session a expiré. Veuillez vous reconnecter.';
          } else if (error.status === 403) {
            errorMessage = 'Accès refusé';
          } else if (error.status === 404) {
            errorMessage = 'Ressource non trouvée';
          } else if (error.status >= 500) {
            errorMessage = 'Erreur serveur. Veuillez réessayer plus tard.';
          } else {
            errorMessage = error.error?.message || errorMessage;
          }
        }

        // Use setTimeout to push the toast outside the current change detection cycle
        setTimeout(() => this.ngZone.run(() => this.toastService.error(errorMessage)), 0);
        return throwError(() => error);
      })
    );
  }
}
