import {
  ChangeDetectionStrategy,
  Component,
  ContentChildren,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  QueryList,
  SimpleChanges,
  TemplateRef,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableLazyLoadEvent, TableModule, Table } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { TagModule } from 'primeng/tag';
import { ConfirmationService, MenuItem, PrimeTemplate } from 'primeng/api';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { SplitButtonModule } from 'primeng/splitbutton';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { APP_CONSTANTS } from '@config/app.constants';
import { AuthFacade } from '@core/auth/auth.facade';
import { TableColumn } from './models/table-column.model';
import { TableAction, TableActionEvent } from './models/table-action.model';
import { TableConfig } from './models/table-config.model';
import { DEFAULT_TABLE_QUERY, TableQuery } from './models/table-query.model';
import { TableExportService } from './services/table-export.service';

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    TooltipModule,
    TagModule,
    ConfirmPopupModule,
    SplitButtonModule,
    TranslateModule,
  ],
  providers: [DatePipe, ConfirmationService],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './data-table.component.html',
  styleUrls: ['./data-table.component.scss'],
})
export class DataTableComponent<T = unknown> implements OnChanges {
  private readonly auth = inject(AuthFacade);
  private readonly date = inject(DatePipe);
  private readonly exporter = inject(TableExportService);
  private readonly confirm = inject(ConfirmationService);
  private readonly t = inject(TranslateService);

  @Input({ required: true }) config!: TableConfig<T>;
  @Input() data: T[] = [];
  @Input() total = 0;
  @Input() loading = false;

  @Output() readonly queryChange = new EventEmitter<TableQuery>();
  @Output() readonly rowAction = new EventEmitter<TableActionEvent<T>>();
  @Output() readonly selectionChange = new EventEmitter<T | T[]>();

  @ContentChildren(PrimeTemplate) templates?: QueryList<PrimeTemplate>;
  @ViewChild('table') protected table?: Table;

  protected readonly searchTerm = signal('');
  protected readonly currentSelection = signal<T | T[] | null>(null);
  protected readonly query = signal<TableQuery>(DEFAULT_TABLE_QUERY);

  protected readonly visibleColumns = computed(() =>
    (this.config?.columns ?? []).filter((c) => !c.hidden),
  );

  protected readonly visibleActions = computed(() =>
    (this.config?.actions ?? []).filter((a) => !a.roles?.length || this.auth.hasAnyRole(a.roles)),
  );

  protected readonly pageSize = computed(
    () => this.config?.pageSize ?? APP_CONSTANTS.defaultPageSize,
  );

  protected readonly pageSizeOptions = computed(
    () => this.config?.pageSizeOptions ?? [...APP_CONSTANTS.pageSizeOptions],
  );

  protected readonly tableStyleClass = computed(() => {
    const parts = ['p-datatable-sm'];
    if (this.config?.stripedRows ?? true) parts.push('p-datatable-striped');
    if (this.config?.showGridlines) parts.push('p-datatable-gridlines');
    return parts.join(' ');
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['config'] && this.config?.pageSize) {
      this.query.update((q) => ({ ...q, size: this.config.pageSize ?? q.size }));
    }
  }

  protected onLazyLoad(event: TableLazyLoadEvent): void {
    const size = event.rows ?? this.pageSize();
    const page = Math.floor((event.first ?? 0) / size);
    const sortField = (Array.isArray(event.sortField) ? event.sortField[0] : event.sortField) ?? undefined;
    const direction =
      typeof event.sortOrder === 'number' ? (event.sortOrder === 1 ? 'asc' : 'desc') : undefined;

    const next: TableQuery = {
      ...this.query(),
      page,
      size,
      sort: sortField,
      direction,
      search: this.searchTerm() || undefined,
    };
    this.query.set(next);
    this.queryChange.emit(next);
  }

  protected onSearch(value: string): void {
    this.searchTerm.set(value);
    const next: TableQuery = { ...this.query(), page: 0, search: value || undefined };
    this.query.set(next);
    this.queryChange.emit(next);
  }

  protected onAction(event: Event, action: TableAction<T>, row: T): void {
    if (action.disabledIf?.(row)) return;
    if (action.confirm) {
      this.confirm.confirm({
        target: event.target as EventTarget,
        message: action.confirm.message,
        header: action.confirm.header ?? 'Please confirm',
        icon: action.confirm.icon ?? 'pi pi-exclamation-triangle',
        acceptLabel: action.confirm.acceptLabel ?? 'Confirm',
        rejectLabel: action.confirm.rejectLabel ?? 'Cancel',
        accept: () => this.rowAction.emit({ key: action.key, row }),
      });
    } else {
      this.rowAction.emit({ key: action.key, row });
    }
  }

  protected onSelectionChange(value: T | T[]): void {
    this.currentSelection.set(value);
    this.selectionChange.emit(value);
  }

  protected readonly exportMenu = computed<MenuItem[]>(() => [
    {
      label: this.t.instant('common.exportXlsx'),
      icon: 'pi pi-file-excel',
      command: () => this.exportAs('xlsx'),
    },
    {
      label: this.t.instant('common.exportPdf'),
      icon: 'pi pi-file-pdf',
      command: () => this.exportAs('pdf'),
    },
  ]);

  protected onExportPrimary(): void {
    this.exportAs('csv');
  }

  protected exportAs(format: 'csv' | 'xlsx' | 'pdf'): void {
    if (!this.config.exportable) return;
    const filename = this.config.exportFilename ?? 'export';
    const cols = this.visibleColumns();
    if (format === 'csv') this.exporter.exportCsv(this.data, cols, filename);
    else if (format === 'xlsx') void this.exporter.exportXlsx(this.data, cols, filename);
    else void this.exporter.exportPdf(this.data, cols, filename);
  }

  protected isActionVisible(action: TableAction<T>, row: T): boolean {
    return action.visibleIf ? action.visibleIf(row) : true;
  }

  protected isActionDisabled(action: TableAction<T>, row: T): boolean {
    return action.disabledIf ? action.disabledIf(row) : false;
  }

  protected renderCell(row: T, column: TableColumn<T>): string {
    const value = this.read(row, column.field);
    if (column.formatter) return column.formatter(value, row);
    if (value === null || value === undefined) return '';
    switch (column.type) {
      case 'date':
        return this.date.transform(value as string, APP_CONSTANTS.dateFormat) ?? '';
      case 'datetime':
        return this.date.transform(value as string, APP_CONSTANTS.dateTimeFormat) ?? '';
      case 'boolean':
        return value ? 'Yes' : 'No';
      default:
        return String(value);
    }
  }

  protected templateRef(name: string | undefined): TemplateRef<unknown> | null {
    if (!name || !this.templates) return null;
    const t = this.templates.find((tmpl) => tmpl.name === name);
    return t ? t.template : null;
  }

  protected read(row: T, path: string): unknown {
    return path.split('.').reduce<unknown>((acc, key) => {
      if (acc === null || acc === undefined) return acc;
      return (acc as Record<string, unknown>)[key];
    }, row);
  }

  protected resolveSeverity(
    column: TableColumn<T>,
    row: T,
  ): 'success' | 'info' | 'warning' | 'danger' | 'secondary' {
    return column.tagSeverity ? column.tagSeverity(this.read(row, column.field), row) : 'info';
  }
}
