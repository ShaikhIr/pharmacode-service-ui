import { Injectable, computed, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { RoleName } from '@core/models/role.model';
import { User } from '@core/models/user.model';
import { NotificationService } from '@core/services/notification.service';
import { TableQuery } from '@shared/components/data-table/models/table-query.model';
import { CreateUserRequest, UsersService } from './users.service';

@Injectable({ providedIn: 'root' })
export class UsersFacade {
  private readonly users = inject(UsersService);
  private readonly notify = inject(NotificationService);
  private readonly t = inject(TranslateService);

  private readonly _items = signal<User[]>([]);
  private readonly _total = signal(0);
  private readonly _loading = signal(false);
  private readonly _selected = signal<User | null>(null);
  private readonly _saving = signal(false);

  readonly items = this._items.asReadonly();
  readonly total = this._total.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly selected = this._selected.asReadonly();
  readonly saving = this._saving.asReadonly();
  readonly hasItems = computed(() => this._items().length > 0);

  load(query: TableQuery): void {
    this._loading.set(true);
    this.users.list(query).subscribe({
      next: (page) => {
        this._items.set(page.content);
        this._total.set(page.totalElements);
        this._loading.set(false);
      },
      error: () => this._loading.set(false),
    });
  }

  select(user: User | null): void {
    this._selected.set(user);
  }

  refresh(query: TableQuery): void {
    this.load(query);
  }

  create(request: CreateUserRequest): void {
    this._saving.set(true);
    this.users
      .create(request)
      .pipe(
        tap({
          next: (created) => {
            this._items.update((list) => [created, ...list]);
            this._total.update((total) => total + 1);
            this._saving.set(false);
            this.notify.success(
              this.t.instant('notifications.userCreated', { username: created.username }),
            );
          },
          error: () => this._saving.set(false),
        }),
      )
      .subscribe();
  }

  assignRoles(id: number, roles: RoleName[]): void {
    this._saving.set(true);
    this.users
      .assignRoles(id, roles)
      .pipe(
        tap({
          next: (updated) => {
            this._items.update((list) => list.map((u) => (u.id === updated.id ? updated : u)));
            this._selected.set(null);
            this._saving.set(false);
            this.notify.success(
              this.t.instant('notifications.rolesUpdated', { username: updated.username }),
            );
          },
          error: () => this._saving.set(false),
        }),
      )
      .subscribe();
  }
}
