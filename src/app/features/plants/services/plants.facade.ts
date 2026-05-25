import { Injectable, computed, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { Plant } from '@core/models/plant.model';
import { NotificationService } from '@core/services/notification.service';
import { TableQuery } from '@shared/components/data-table/models/table-query.model';
import { CreatePlantRequest, PlantsService, UpdatePlantRequest } from './plants.service';

@Injectable({ providedIn: 'root' })
export class PlantsFacade {
  private readonly plants = inject(PlantsService);
  private readonly notify = inject(NotificationService);
  private readonly t = inject(TranslateService);

  private readonly _items = signal<Plant[]>([]);
  private readonly _total = signal(0);
  private readonly _loading = signal(false);
  private readonly _saving = signal(false);
  private readonly _deleting = signal(false);

  readonly items = this._items.asReadonly();
  readonly total = this._total.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly saving = this._saving.asReadonly();
  readonly deleting = this._deleting.asReadonly();
  readonly hasItems = computed(() => this._items().length > 0);

  load(query: TableQuery): void {
    this._loading.set(true);
    this.plants.list(query).subscribe({
      next: (page) => {
        this._items.set(page.content);
        this._total.set(page.totalElements);
        this._loading.set(false);
      },
      error: () => this._loading.set(false),
    });
  }

  refresh(query: TableQuery): void {
    this.load(query);
  }

  create(request: CreatePlantRequest): void {
    this._saving.set(true);
    this.plants
      .create(request)
      .pipe(
        tap({
          next: (created) => {
            this._items.update((list) => [created, ...list]);
            this._total.update((total) => total + 1);
            this._saving.set(false);
            this.notify.success(
              this.t.instant('notifications.plantCreated', { name: created.name }),
            );
          },
          error: () => this._saving.set(false),
        }),
      )
      .subscribe();
  }

  update(id: number, request: UpdatePlantRequest): void {
    this._saving.set(true);
    this.plants
      .update(id, request)
      .pipe(
        tap({
          next: (updated) => {
            this._items.update((list) => list.map((p) => (p.id === updated.id ? updated : p)));
            this._saving.set(false);
            this.notify.success(
              this.t.instant('notifications.plantUpdated', { name: updated.name }),
            );
          },
          error: () => this._saving.set(false),
        }),
      )
      .subscribe();
  }

  delete(id: number, name: string): void {
    this._deleting.set(true);
    this.plants
      .delete(id)
      .pipe(
        tap({
          next: () => {
            this._items.update((list) => list.filter((p) => p.id !== id));
            this._total.update((total) => total - 1);
            this._deleting.set(false);
            this.notify.success(this.t.instant('notifications.plantDeleted', { name }));
          },
          error: () => this._deleting.set(false),
        }),
      )
      .subscribe();
  }
}
