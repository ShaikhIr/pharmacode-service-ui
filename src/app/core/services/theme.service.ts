import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { StorageService } from './storage.service';

export type ThemeMode = 'light' | 'dark';
export type Brand = 'default' | 'emerald';

export const AVAILABLE_BRANDS: { id: Brand; label: string }[] = [
  { id: 'default', label: 'Pharmacode Blue' },
  { id: 'emerald', label: 'Pharmacode Emerald' },
];

const THEME_KEY = 'theme';
const BRAND_KEY = 'brand';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly storage = inject(StorageService);
  private readonly mode = signal<ThemeMode>(this.initialMode());
  private readonly brand = signal<Brand>(this.initialBrand());

  readonly current = computed(() => this.mode());
  readonly currentBrand = computed(() => this.brand());
  readonly isDark = computed(() => this.mode() === 'dark');

  constructor() {
    effect(() => {
      const m = this.mode();
      const b = this.brand();
      const body = document.body;
      body.classList.toggle('theme-dark', m === 'dark');
      body.classList.toggle('theme-light', m === 'light');
      AVAILABLE_BRANDS.forEach(({ id }) => body.classList.toggle(`brand-${id}`, id === b));
      this.swapPrimeTheme(m);
      this.storage.write(THEME_KEY, m);
      this.storage.write(BRAND_KEY, b);
    });
  }

  toggle(): void {
    this.mode.update((m) => (m === 'dark' ? 'light' : 'dark'));
  }

  set(mode: ThemeMode): void {
    this.mode.set(mode);
  }

  setBrand(brand: Brand): void {
    this.brand.set(brand);
  }

  private initialMode(): ThemeMode {
    const saved = this.storage.read<ThemeMode>(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  private initialBrand(): Brand {
    const saved = this.storage.read<Brand>(BRAND_KEY);
    if (saved && AVAILABLE_BRANDS.some((b) => b.id === saved)) return saved;
    return 'default';
  }

  private swapPrimeTheme(mode: ThemeMode): void {
    const id = 'primeng-theme';
    const href = `themes/lara-${mode === 'dark' ? 'dark' : 'light'}-blue/theme.css`;
    let el = document.getElementById(id) as HTMLLinkElement | null;
    if (!el) {
      el = document.createElement('link');
      el.id = id;
      el.rel = 'stylesheet';
      document.head.appendChild(el);
    }
    if (!el.href.endsWith(href)) el.href = href;
  }
}
