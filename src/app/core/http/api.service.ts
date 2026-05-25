import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '@env/environment';
import { ApiResponse } from '@core/models/api-response.model';

type ParamPrimitive = string | number | boolean;
type ParamRecord = Record<string, ParamPrimitive | ParamPrimitive[] | null | undefined>;

export interface RequestOptions {
  params?: ParamRecord | HttpParams;
  context?: HttpContext;
  responseType?: 'json';
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  get<T>(path: string, options: RequestOptions = {}): Observable<T> {
    return this.http
      .get<ApiResponse<T>>(this.url(path), this.buildOptions(options))
      .pipe(map((r) => r.data));
  }

  post<T, B = unknown>(path: string, body: B, options: RequestOptions = {}): Observable<T> {
    return this.http
      .post<ApiResponse<T>>(this.url(path), body, this.buildOptions(options))
      .pipe(map((r) => r.data));
  }

  put<T, B = unknown>(path: string, body: B, options: RequestOptions = {}): Observable<T> {
    return this.http
      .put<ApiResponse<T>>(this.url(path), body, this.buildOptions(options))
      .pipe(map((r) => r.data));
  }

  patch<T, B = unknown>(path: string, body: B, options: RequestOptions = {}): Observable<T> {
    return this.http
      .patch<ApiResponse<T>>(this.url(path), body, this.buildOptions(options))
      .pipe(map((r) => r.data));
  }

  delete<T>(path: string, options: RequestOptions = {}): Observable<T> {
    return this.http
      .delete<ApiResponse<T>>(this.url(path), this.buildOptions(options))
      .pipe(map((r) => r.data));
  }

  private url(path: string): string {
    return `${this.base}${path.startsWith('/') ? '' : '/'}${path}`;
  }

  private buildOptions(options: RequestOptions) {
    return {
      params: this.toParams(options.params),
      context: options.context,
    };
  }

  private toParams(input?: ParamRecord | HttpParams): HttpParams | undefined {
    if (!input) return undefined;
    if (input instanceof HttpParams) return input;
    let params = new HttpParams();
    Object.entries(input).forEach(([key, value]) => {
      if (value === null || value === undefined) return;
      if (Array.isArray(value)) value.forEach((v) => (params = params.append(key, String(v))));
      else params = params.set(key, String(value));
    });
    return params;
  }
}
