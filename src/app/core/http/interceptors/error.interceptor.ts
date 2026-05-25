import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { Injector, inject } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, catchError, filter, switchMap, take, throwError } from 'rxjs';
import { AuthFacade } from '@core/auth/auth.facade';
import { TokenStorageService } from '@core/auth/token-storage.service';
import { LoggerService } from '@core/services/logger.service';
import { NotificationService } from '@core/services/notification.service';
import { ApiErrorResponse } from '@core/models/api-response.model';
import { SKIP_AUTH, SKIP_ERROR_TOAST } from '../http-context.tokens';

let refreshing = false;
const refreshGate = new BehaviorSubject<string | null>(null);

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  // AuthFacade transitively depends on TranslateService. Resolving it eagerly
  // here causes a circular DI during the i18n APP_INITIALIZER (which makes an
  // HTTP call before AuthFacade is fully constructed). Defer to error time.
  const injector = inject(Injector);
  const log = inject(LoggerService);
  const notify = inject(NotificationService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const isAuthEndpoint = req.url.includes('/auth/login') || req.url.includes('/auth/refresh');

      if (err.status === 401 && !isAuthEndpoint && !req.context.get(SKIP_AUTH)) {
        const auth = injector.get(AuthFacade);
        const tokens = injector.get(TokenStorageService);
        const router = injector.get(Router);
        return handle401(req, next, auth, tokens, router);
      }

      if (!req.context.get(SKIP_ERROR_TOAST)) {
        const message = extractMessage(err);
        if (err.status === 403) notify.warn(message, 'Access denied');
        else if (err.status === 0)
          notify.error('Server unreachable. Check your connection.', 'Network error');
        else if (err.status >= 500) notify.error(message, 'Server error');
        else notify.error(message, 'Request failed');
        log.error('HTTP error', err);
      }

      return throwError(() => err);
    }),
  );
};

function handle401(
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
  auth: AuthFacade,
  tokens: TokenStorageService,
  router: Router,
): Observable<HttpEvent<unknown>> {
  if (refreshing) {
    return refreshGate.pipe(
      filter((token): token is string => token !== null),
      take(1),
      switchMap((token) => next(retryWithToken(req, token))),
    );
  }

  refreshing = true;
  refreshGate.next(null);

  return auth.refresh().pipe(
    switchMap((session) => {
      refreshing = false;
      refreshGate.next(session.accessToken);
      return next(retryWithToken(req, session.accessToken));
    }),
    catchError((err) => {
      refreshing = false;
      tokens.clear();
      auth.signOutLocal();
      router.navigate(['/auth/login'], { queryParams: { reason: 'expired' } });
      return throwError(() => err);
    }),
  );
}

function retryWithToken(req: HttpRequest<unknown>, token: string): HttpRequest<unknown> {
  return req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
}

function extractMessage(err: HttpErrorResponse): string {
  const body = err.error as ApiErrorResponse | string | null;
  if (typeof body === 'string') return body;
  if (body?.message) return body.message;
  return err.message || 'Unexpected error';
}
