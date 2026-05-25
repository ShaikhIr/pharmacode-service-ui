import { Injectable, computed, inject, signal } from '@angular/core';
import { AuditLog } from '@core/models/audit-log.model';
import { TableQuery } from '@shared/components/data-table/models/table-query.model';
import { AuditLogFilters, AuditLogsService } from './audit-logs.service';

@Injectable({ providedIn: 'root' })
export class AuditLogsFacade {
  private readonly service = inject(AuditLogsService);

  private readonly _items = signal<AuditLog[]>([]);
  private readonly _total = signal(0);
  private readonly _loading = signal(false);

  readonly items = this._items.asReadonly();
  readonly total = this._total.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly hasItems = computed(() => this._items().length > 0);

  load(query: TableQuery, filters?: AuditLogFilters): void {
    this._loading.set(true);
    this.service.list(query, filters).subscribe({
      next: (page) => {
        this._items.set(page.content);
        this._total.set(page.totalElements);
        this._loading.set(false);
      },
      error: () => this._loading.set(false),
    });
  }

  refresh(query: TableQuery, filters?: AuditLogFilters): void {
    this.load(query, filters);
  }
}
