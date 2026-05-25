import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, map, tap, throwError } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import {
  AuthResponse,
  AuthSession,
  LoginRequest,
  RegisterRequest,
} from '@core/models/auth.model';
import { RoleName } from '@core/models/role.model';
import { User } from '@core/models/user.model';
import { LoggerService } from '@core/services/logger.service';
import { NotificationService } from '@core/services/notification.service';
import { AuthService } from './auth.service';
import { TokenStorageService } from './token-storage.service';

@Injectable({ providedIn: 'root' })
export class AuthFacade {
  private readonly authService = inject(AuthService);
  private readonly tokens = inject(TokenStorageService);
  private readonly router = inject(Router);
  private readonly notify = inject(NotificationService);
  private readonly log = inject(LoggerService);
  private readonly t = inject(TranslateService);

  private readonly _session = signal<AuthSession | null>(this.tokens.load());
  private readonly _busy = signal(false);

  readonly session = this._session.asReadonly();
  readonly busy = this._busy.asReadonly();
  readonly user = computed<User | null>(() => this._session()?.user ?? null);
  readonly isAuthenticated = computed(() => this._session() !== null);
  readonly roles = computed<RoleName[]>(
    () => (this._session()?.user.roles?.map((r) => r.name) ?? []) as RoleName[],
  );
  readonly displayName = computed(() => {
    const u = this.user();
    return u ? `${u.firstName} ${u.lastName}`.trim() || u.username : '';
  });
  readonly initials = computed(() => {
    const u = this.user();
    if (!u) return '';
    return `${(u.firstName[0] ?? '').toUpperCase()}${(u.lastName[0] ?? '').toUpperCase()}`;
  });

  hasRole(role: RoleName): boolean {
    return this.roles().includes(role);
  }

  hasAnyRole(required: RoleName[] | string[]): boolean {
    if (!required?.length) return true;
    const owned = this.roles();
    return required.some((r) => owned.includes(r as RoleName));
  }

  login(payload: LoginRequest, redirectTo = '/dashboard'): Observable<AuthSession> {
    this._busy.set(true);
    return this.authService.login(payload).pipe(
      map((res) => this.persist(res)),
      tap({
        next: () => {
          this._busy.set(false);
          this.notify.success(this.t.instant('notifications.welcomeBack'));
          this.router.navigateByUrl(redirectTo);
        },
        error: () => this._busy.set(false),
      }),
    );
  }

  register(payload: RegisterRequest): Observable<User> {
    this._busy.set(true);
    return this.authService.register(payload).pipe(
      tap({
        next: () => {
          this._busy.set(false);
          this.notify.success(this.t.instant('notifications.accountCreated'));
          this.router.navigate(['/auth/login']);
        },
        error: () => this._busy.set(false),
      }),
    );
  }

  refresh(): Observable<AuthSession> {
    const token = this.tokens.refreshToken();
    if (!token) return throwError(() => new Error('Missing refresh token'));
    return this.authService.refresh(token).pipe(map((res) => this.persist(res)));
  }

  logout(): void {
    this.signOutLocal();
    this.notify.info(this.t.instant('notifications.signedOut'));
    this.router.navigate(['/auth/login']);
  }

  signOutLocal(): void {
    this.tokens.clear();
    this._session.set(null);
  }

  private persist(res: AuthResponse): AuthSession {
    const session: AuthSession = {
      accessToken: res.accessToken,
      refreshToken: res.refreshToken,
      expiresAt: res.expiresAt,
      user: res.user,
    };
    this.tokens.save(session);
    this._session.set(session);
    this.log.debug('Session persisted', session.user.username);
    return session;
  }
}
