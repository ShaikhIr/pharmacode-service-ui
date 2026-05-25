import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { AuthFacade } from '@core/auth/auth.facade';
import { NavItem, NAVIGATION } from '@config/navigation.config';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, TranslateModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent {
  private readonly auth = inject(AuthFacade);
  readonly collapsed = input<boolean>(false);

  protected readonly items = computed(() => this.filter(NAVIGATION));

  private filter(items: NavItem[]): NavItem[] {
    return items
      .filter((it) => this.auth.hasAnyRole(it.roles ?? []))
      .map((it) => ({ ...it, children: it.children ? this.filter(it.children) : undefined }))
      .filter((it) => it.route || (it.children && it.children.length));
  }
}
