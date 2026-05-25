import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { DialogModule } from 'primeng/dialog';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuditLog } from '@core/models/audit-log.model';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { TableActionEvent } from '@shared/components/data-table/models/table-action.model';
import {
  DEFAULT_TABLE_QUERY,
  TableQuery,
} from '@shared/components/data-table/models/table-query.model';
import { AuditLogsFacade } from '../../services/audit-logs.facade';
import { AuditLogFilters } from '../../services/audit-logs.service';
import { createAuditLogTableConfig } from '../../configs/audit-log-table.config';

@Component({
  selector: 'app-audit-log-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    DropdownModule,
    DialogModule,
    TranslateModule,
    PageHeaderComponent,
    DataTableComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './audit-log-list.component.html',
  styleUrls: ['./audit-log-list.component.scss'],
})
export class AuditLogListComponent {
  protected readonly facade = inject(AuditLogsFacade);
  private readonly t = inject(TranslateService);
  private readonly destroy = inject(DestroyRef);

  protected readonly tableConfig = signal(createAuditLogTableConfig(this.t));

  protected readonly detailDialogVisible = signal(false);
  protected readonly selectedLog = signal<AuditLog | null>(null);

  protected readonly entityTypeFilter = signal<string | null>(null);
  protected readonly actionFilter = signal<string | null>(null);

  protected readonly entityTypeOptions = [
    { label: 'All', value: null },
    { label: 'User', value: 'USER' },
    { label: 'Plant', value: 'PLANT' },
    { label: 'Company Code', value: 'COMPANY_CODE' },
    { label: 'Material', value: 'MATERIAL' },
    { label: 'Pharma Code Group', value: 'PHARMA_CODE_GROUP' },
    { label: 'Pharma Code Digit Option', value: 'PHARMA_CODE_DIGIT_OPTION' },
    { label: 'Pharma Code Allocation', value: 'PHARMA_CODE_ALLOCATION' },
  ];

  protected readonly actionOptions = [
    { label: 'All', value: null },
    { label: 'Create', value: 'CREATE' },
    { label: 'Update', value: 'UPDATE' },
    { label: 'Delete', value: 'DELETE' },
    { label: 'Allocate', value: 'ALLOCATE' },
    { label: 'Unallocate', value: 'UNALLOCATE' },
    { label: 'Block', value: 'BLOCK' },
    { label: 'Unblock', value: 'UNBLOCK' },
    { label: 'Approve', value: 'APPROVE' },
    { label: 'Reject', value: 'REJECT' },
  ];

  private currentQuery: TableQuery = { ...DEFAULT_TABLE_QUERY, sort: 'performedAt', direction: 'desc' };

  constructor() {
    this.t.onLangChange.pipe(takeUntilDestroyed(this.destroy)).subscribe(() => {
      this.tableConfig.set(createAuditLogTableConfig(this.t));
    });
  }

  onQueryChange(query: TableQuery): void {
    this.currentQuery = query;
    this.facade.load(query, this.buildFilters());
  }

  onAction(event: TableActionEvent<AuditLog>): void {
    if (event.key === 'detail') {
      this.selectedLog.set(event.row);
      this.detailDialogVisible.set(true);
    }
  }

  onFilterChange(): void {
    this.currentQuery = { ...this.currentQuery, page: 0 };
    this.facade.load(this.currentQuery, this.buildFilters());
  }

  onRefresh(): void {
    this.facade.refresh(this.currentQuery, this.buildFilters());
  }

  onDetailDialogVisibility(visible: boolean): void {
    this.detailDialogVisible.set(visible);
    if (!visible) this.selectedLog.set(null);
  }

  parseJson(json: string | null): Record<string, unknown> | null {
    if (!json) return null;
    try {
      return JSON.parse(json);
    } catch {
      return null;
    }
  }

  getChangedFields(log: AuditLog): { field: string; before: unknown; after: unknown }[] {
    const oldObj = this.parseJson(log.oldValues) ?? {};
    const newObj = this.parseJson(log.newValues) ?? {};
    const allKeys = new Set([...Object.keys(oldObj), ...Object.keys(newObj)]);
    return Array.from(allKeys).map((field) => ({
      field,
      before: oldObj[field] ?? '—',
      after: newObj[field] ?? '—',
    }));
  }

  private buildFilters(): AuditLogFilters {
    const filters: AuditLogFilters = {};
    if (this.entityTypeFilter()) filters.entityType = this.entityTypeFilter()!;
    if (this.actionFilter()) filters.action = this.actionFilter()!;
    return filters;
  }
}
