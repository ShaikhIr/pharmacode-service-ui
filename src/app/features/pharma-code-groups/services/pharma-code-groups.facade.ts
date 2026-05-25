import { Injectable, computed, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { PharmaCodeGroup } from '@core/models/pharma-code.model';
import { NotificationService } from '@core/services/notification.service';
import { TableQuery } from '@shared/components/data-table/models/table-query.model';
import { CreatePharmaCodeGroupRequest, PharmaCodeGroupsService, UpdatePharmaCodeGroupRequest } from './pharma-code-groups.service';

@Injectable({ providedIn: 'root' })
export class PharmaCodeGroupsFacade {
  private readonly groups = inject(PharmaCodeGroupsService);
  private readonly notify = inject(NotificationService);
  private readonly t = inject(TranslateService);

  private readonly _items = signal<PharmaCodeGroup[]>([]);
  private readonly _total = signal(0);
  private readonly _loading = signal(false);
  private readonly _saving = signal(false);

  readonly items = this._items.asReadonly();
  readonly total = this._total.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly saving = this._saving.asReadonly();
  readonly hasItems = computed(() => this._items().length > 0);

  load(query: TableQuery): void {
    this._loading.set(true);
    this.groups.list(query).subscribe({
      next: (page) => { this._items.set(page.content); this._total.set(page.totalElements); this._loading.set(false); },
      error: () => this._loading.set(false),
    });
  }

  refresh(query: TableQuery): void { this.load(query); }

  create(request: CreatePharmaCodeGroupRequest): void {
    this._saving.set(true);
    this.groups.create(request).pipe(tap({
      next: (created) => { this._items.update((l) => [created, ...l]); this._total.update((t) => t + 1); this._saving.set(false); this.notify.success(this.t.instant('notifications.pharmaGroupCreated', { name: created.displayName })); },
      error: () => this._saving.set(false),
    })).subscribe();
  }

  update(id: number, request: UpdatePharmaCodeGroupRequest): void {
    this._saving.set(true);
    this.groups.update(id, request).pipe(tap({
      next: (updated) => { this._items.update((l) => l.map((g) => g.id === updated.id ? updated : g)); this._saving.set(false); this.notify.success(this.t.instant('notifications.pharmaGroupUpdated', { name: updated.displayName })); },
      error: () => this._saving.set(false),
    })).subscribe();
  }

  delete(id: number, name: string): void {
    this._saving.set(true);
    this.groups.delete(id).pipe(tap({
      next: () => { this._items.update((l) => l.filter((g) => g.id !== id)); this._total.update((t) => t - 1); this._saving.set(false); this.notify.success(this.t.instant('notifications.pharmaGroupDeleted', { name })); },
      error: () => this._saving.set(false),
    })).subscribe();
  }

  updateInList(updated: PharmaCodeGroup): void {
    this._items.update((list) => list.map((g) => (g.id === updated.id ? updated : g)));
  }
}
