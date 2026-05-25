import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { MenuItem } from 'primeng/api';
import { AvatarModule } from 'primeng/avatar';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AuthFacade } from '@core/auth/auth.facade';
import { ThemeService, AVAILABLE_BRANDS, Brand } from '@core/services/theme.service';
import { I18nService } from '@core/i18n/i18n.service';
import { Language } from '@core/i18n/i18n.providers';
import { BreadcrumbsComponent } from '@shared/components/breadcrumbs/breadcrumbs.component';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    MenuModule,
    AvatarModule,
    TranslateModule,
    BreadcrumbsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.scss'],
})
export class TopbarComponent {
  private readonly auth = inject(AuthFacade);
  private readonly theme = inject(ThemeService);
  private readonly i18n = inject(I18nService);
  private readonly t = inject(TranslateService);

  readonly toggleSidebar = output<void>();
  protected readonly displayName = this.auth.displayName;
  protected readonly initials = this.auth.initials;
  protected readonly isDark = this.theme.isDark;
  protected readonly currentLang = this.i18n.current;

  protected readonly profileMenu = computed<MenuItem[]>(() => [
    { label: this.auth.user()?.email ?? '', disabled: true },
    { separator: true },
    {
      label: this.t.instant('common.signOut'),
      icon: 'pi pi-sign-out',
      command: () => this.auth.logout(),
    },
  ]);

  protected readonly languageMenu = computed<MenuItem[]>(() =>
    this.i18n.languages().map((l) => ({
      label: l.label,
      icon: this.currentLang() === l.id ? 'pi pi-check' : 'pi pi-circle-off',
      command: () => this.i18n.use(l.id as Language),
    })),
  );

  protected readonly brandMenu = computed<MenuItem[]>(() =>
    AVAILABLE_BRANDS.map((b) => ({
      label: b.label,
      icon: this.theme.currentBrand() === b.id ? 'pi pi-check' : 'pi pi-circle-off',
      command: () => this.theme.setBrand(b.id as Brand),
    })),
  );

  protected onToggleTheme(): void {
    this.theme.toggle();
  }

  protected onToggleSidebar(): void {
    this.toggleSidebar.emit();
  }
}
