import { Provider } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { EMPTY, Observable, of } from 'rxjs';

/**
 * Lightweight TranslateService stub for unit tests. Avoids the cost of wiring
 * a real TranslateModule with HTTP loader in every spec. `instant` returns the
 * key (or `key|{params}`) so assertions can match either form.
 *
 * The Observable fields are required by TranslatePipe — it subscribes to all
 * three on init to live-update when language or translations change.
 */
export class TranslateServiceStub {
  currentLang = 'en';
  defaultLang = 'en';

  // TranslatePipe subscribes to these — must be live Observables.
  onLangChange: Observable<{ lang: string; translations: unknown }> = EMPTY;
  onTranslationChange: Observable<{ lang: string; translations: unknown }> = EMPTY;
  onDefaultLangChange: Observable<{ lang: string; translations: unknown }> = EMPTY;

  instant(key: string, params?: Record<string, unknown>): string {
    return params ? `${key}|${JSON.stringify(params)}` : key;
  }

  get(key: string): Observable<string> {
    return of(this.instant(key));
  }

  use(lang: string): Observable<string> {
    this.currentLang = lang;
    return of(lang);
  }

  setDefaultLang(_lang: string): void {
    /* noop */
  }

  addLangs(_langs: string[]): void {
    /* noop */
  }
}

export function provideTranslateStub(): Provider {
  return { provide: TranslateService, useClass: TranslateServiceStub };
}
