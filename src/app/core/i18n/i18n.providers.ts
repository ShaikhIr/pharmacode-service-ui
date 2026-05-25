import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { APP_INITIALIZER, EnvironmentProviders, importProvidersFrom, makeEnvironmentProviders } from '@angular/core';
import { TranslateLoader, TranslateModule, TranslateService } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { firstValueFrom } from 'rxjs';
import { authInterceptor } from '@core/http/interceptors/auth.interceptor';
import { errorInterceptor } from '@core/http/interceptors/error.interceptor';
import { loadingInterceptor } from '@core/http/interceptors/loading.interceptor';
import { StorageService } from '@core/services/storage.service';

export const SUPPORTED_LANGUAGES = ['en', 'fr'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

const LANG_KEY = 'lang';

function loaderFactory(http: HttpClient): TranslateLoader {
  return new TranslateHttpLoader(http, 'assets/i18n/', '.json');
}

function pickInitialLanguage(storage: StorageService): Language {
  const saved = storage.read<Language>(LANG_KEY);
  if (saved && (SUPPORTED_LANGUAGES as readonly string[]).includes(saved)) return saved;
  const nav = navigator.language?.toLowerCase().split('-')[0];
  return nav && (SUPPORTED_LANGUAGES as readonly string[]).includes(nav) ? (nav as Language) : 'en';
}

function initTranslations(translate: TranslateService, storage: StorageService) {
  return async (): Promise<void> => {
    translate.addLangs([...SUPPORTED_LANGUAGES]);
    translate.setDefaultLang('en');
    const lang = pickInitialLanguage(storage);
    await firstValueFrom(translate.use(lang));
    document.documentElement.lang = lang;
  };
}

/**
 * Bundles HttpClient (with interceptors) + ngx-translate so the i18n module is
 * a single addition to `app.config.ts`. We provide HttpClient here because
 * TranslateHttpLoader requires it before TranslateService instantiates.
 */
export function provideI18n(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor, loadingInterceptor])),
    importProvidersFrom(
      TranslateModule.forRoot({
        defaultLanguage: 'en',
        loader: { provide: TranslateLoader, useFactory: loaderFactory, deps: [HttpClient] },
      }),
    ),
    {
      provide: APP_INITIALIZER,
      multi: true,
      useFactory: initTranslations,
      deps: [TranslateService, StorageService],
    },
  ]);
}
