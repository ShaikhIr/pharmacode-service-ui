import { Injectable, computed, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { PharmaCodeAllocation } from '@core/models/pharma-code.model';
import { NotificationService } from '@core/services/notification.service';
import { TableQuery } from '@shared/components/data-table/models/table-query.model';
import { AllocateCustomRequest, AllocateFromAvailableRequest, AllocateSequentialRequest, PharmaCodeActionRequest, PharmaCodesService, UnallocateByCodeRequest } from './pharma-codes.service';

@Injectable({ providedIn: 'root' })
export class PharmaCodesFacade {
  private readonly codes = inject(PharmaCodesService);
  private readonly notify = inject(NotificationService);
  private readonly t = inject(TranslateService);

  private readonly _items = signal<PharmaCodeAllocation[]>([]);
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
    this.codes.list(query).subscribe({
      next: (page) => { this._items.set(page.content); this._total.set(page.totalElements); this._loading.set(false); },
      error: () => this._loading.set(false),
    });
  }

  refresh(query: TableQuery): void { this.load(query); }

  allocateSequential(request: AllocateSequentialRequest, query: TableQuery): void {
    this._saving.set(true);
    this.codes.allocateSequential(request).pipe(tap({
      next: (created) => { this._saving.set(false); this.notify.success(this.t.instant('notifications.pharmaCodeAllocated', { code: created.pharmaCode })); this.load(query); },
      error: () => this._saving.set(false),
    })).subscribe();
  }

  allocateCustom(request: AllocateCustomRequest, query: TableQuery): void {
    this._saving.set(true);
    this.codes.allocateCustom(request).pipe(tap({
      next: (created) => { this._saving.set(false); this.notify.success(this.t.instant('notifications.pharmaCodeAllocated', { code: created.pharmaCode })); this.load(query); },
      error: () => this._saving.set(false),
    })).subscribe();
  }

  unallocate(id: number, request: PharmaCodeActionRequest, query: TableQuery): void {
    this._saving.set(true);
    this.codes.unallocate(id, request).pipe(tap({
      next: (updated) => { this._items.update((l) => l.map((a) => a.id === updated.id ? updated : a)); this._saving.set(false); this.notify.success(this.t.instant('notifications.pharmaCodeUnallocated', { code: updated.pharmaCode })); },
      error: () => this._saving.set(false),
    })).subscribe();
  }

  unallocateByCode(request: UnallocateByCodeRequest, query: TableQuery): void {
    this._saving.set(true);
    this.codes.unallocateByCode(request).pipe(tap({
      next: (updated) => { this._saving.set(false); this.notify.success(this.t.instant('notifications.pharmaCodeUnallocated', { code: updated.pharmaCode })); this.load(query); },
      error: () => this._saving.set(false),
    })).subscribe();
  }

  allocateFromAvailable(request: AllocateFromAvailableRequest, query: TableQuery): void {
    this._saving.set(true);
    this.codes.allocateFromAvailable(request).pipe(tap({
      next: (created) => { this._saving.set(false); this.notify.success(this.t.instant('notifications.pharmaCodeAllocated', { code: created.pharmaCode })); this.load(query); },
      error: () => this._saving.set(false),
    })).subscribe();
  }

  block(id: number, request: PharmaCodeActionRequest): void {
    this._saving.set(true);
    this.codes.block(id, request).pipe(tap({
      next: (updated) => { this._items.update((l) => l.map((a) => a.id === updated.id ? updated : a)); this._saving.set(false); this.notify.success(this.t.instant('notifications.pharmaCodeBlocked', { code: updated.pharmaCode })); },
      error: () => this._saving.set(false),
    })).subscribe();
  }

  unblock(id: number, request: PharmaCodeActionRequest): void {
    this._saving.set(true);
    this.codes.unblock(id, request).pipe(tap({
      next: (updated) => { this._items.update((l) => l.map((a) => a.id === updated.id ? updated : a)); this._saving.set(false); this.notify.success(this.t.instant('notifications.pharmaCodeUnblocked', { code: updated.pharmaCode })); },
      error: () => this._saving.set(false),
    })).subscribe();
  }

  approve(id: number, request: PharmaCodeActionRequest): void {
    this._saving.set(true);
    this.codes.approve(id, request).pipe(tap({
      next: (updated) => { this._items.update((l) => l.map((a) => a.id === updated.id ? updated : a)); this._saving.set(false); this.notify.success(this.t.instant('notifications.pharmaCodeApproved', { code: updated.pharmaCode })); },
      error: () => this._saving.set(false),
    })).subscribe();
  }

  reject(id: number, request: PharmaCodeActionRequest): void {
    this._saving.set(true);
    this.codes.reject(id, request).pipe(tap({
      next: (updated) => { this._items.update((l) => l.map((a) => a.id === updated.id ? updated : a)); this._saving.set(false); this.notify.success(this.t.instant('notifications.pharmaCodeRejected', { code: updated.pharmaCode })); },
      error: () => this._saving.set(false),
    })).subscribe();
  }
}
