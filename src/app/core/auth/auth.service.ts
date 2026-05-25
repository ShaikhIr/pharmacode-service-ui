import { HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  AuthResponse,
  LoginRequest,
  RefreshTokenRequest,
  RegisterRequest,
} from '@core/models/auth.model';
import { User } from '@core/models/user.model';
import { ApiService } from '@core/http/api.service';
import { SKIP_AUTH } from '@core/http/http-context.tokens';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);

  login(payload: LoginRequest): Observable<AuthResponse> {
    return this.api.post<AuthResponse, LoginRequest>('/auth/login', payload, {
      context: new HttpContext().set(SKIP_AUTH, true),
    });
  }

  register(payload: RegisterRequest): Observable<User> {
    return this.api.post<User, RegisterRequest>('/auth/register', payload, {
      context: new HttpContext().set(SKIP_AUTH, true),
    });
  }

  refresh(refreshToken: string): Observable<AuthResponse> {
    return this.api.post<AuthResponse, RefreshTokenRequest>(
      '/auth/refresh',
      { refreshToken },
      { context: new HttpContext().set(SKIP_AUTH, true) },
    );
  }

  me(): Observable<User> {
    return this.api.get<User>('/users/me');
  }
}
