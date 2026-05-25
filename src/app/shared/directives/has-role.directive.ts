import {
  Directive,
  Input,
  TemplateRef,
  ViewContainerRef,
  effect,
  inject,
  signal,
} from '@angular/core';
import { AuthFacade } from '@core/auth/auth.facade';
import { RoleName } from '@core/models/role.model';

/**
 * Structural directive that renders the host template only when the current
 * user has at least one of the supplied roles.
 *
 * Usage: <button *appHasRole="['ROLE_ADMIN']">Edit</button>
 */
@Directive({ selector: '[appHasRole]', standalone: true })
export class HasRoleDirective {
  private readonly auth = inject(AuthFacade);
  private readonly view = inject(ViewContainerRef);
  private readonly template = inject(TemplateRef<unknown>);

  private readonly required = signal<RoleName[]>([]);
  private mounted = false;

  constructor() {
    effect(() => {
      const allowed = this.auth.hasAnyRole(this.required());
      if (allowed && !this.mounted) {
        this.view.createEmbeddedView(this.template);
        this.mounted = true;
      } else if (!allowed && this.mounted) {
        this.view.clear();
        this.mounted = false;
      }
    });
  }

  @Input({ required: true }) set appHasRole(roles: RoleName | RoleName[]) {
    this.required.set(Array.isArray(roles) ? roles : [roles]);
  }
}
