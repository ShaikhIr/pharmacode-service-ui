import { Injectable, computed, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Language, SUPPORTED_LANGUAGES } from './i18n.providers';
import { StorageService } from '@core/services/storage.service';

const LANG_KEY = 'lang';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly translate = inject(TranslateService);
  private readonly storage = inject(StorageService);
  private readonly _current = signal<Language>(this.translate.currentLang as Language);

  readonly current = this._current.asReadonly();
  readonly languages = computed(() =>
    SUPPORTED_LANGUAGES.map((id) => ({ id, label: id.toUpperCase() })),
  );

  use(lang: Language): void {
    if (!(SUPPORTED_LANGUAGES as readonly string[]).includes(lang)) return;
    this.translate.use(lang).subscribe(() => {
      this._current.set(lang);
      this.storage.write(LANG_KEY, lang);
      document.documentElement.lang = lang;
    });
  }

  instant(key: string, params?: Record<string, unknown>): string {
    return this.translate.instant(key, params);
  }
}
