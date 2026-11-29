import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const jwtInterceptor: HttpInterceptorFn = (request, next) => {
  const token = localStorage.getItem('token');
  const auth = inject(AuthService);
  const router = inject(Router);

  const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
  return next(request.clone({ setHeaders: headers })).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        !request.url.includes('/api/auth/')
      ) {
        const current = router.url.split('?')[0];
        auth.logout();
        if (current !== '/login' && current !== '/register') {
          void router.navigate(['/login'], { queryParams: { returnUrl: current } });
        }
      }
      return throwError(() => error);
    }),
  );
};
