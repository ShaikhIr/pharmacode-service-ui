import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { AuthFacade } from '@core/auth/auth.facade';
import { RoleName } from '@core/models/role.model';
import { NotificationService } from '@core/services/notification.service';

export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthFacade);
  const router = inject(Router);
  const notify = inject(NotificationService);
  const t = inject(TranslateService);
  const required = (route.data['roles'] as RoleName[] | undefined) ?? [];

  if (auth.hasAnyRole(required)) return true;
  notify.warn(t.instant('notifications.noPageAccess'));
  return router.createUrlTree(['/dashboard']);
};
