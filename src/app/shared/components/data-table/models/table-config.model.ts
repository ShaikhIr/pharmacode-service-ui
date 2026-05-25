import { TableAction } from './table-action.model';
import { TableColumn } from './table-column.model';

export type SelectionMode = 'none' | 'single' | 'multiple';

export interface TableConfig<T = unknown> {
  columns: TableColumn<T>[];
  actions?: TableAction<T>[];
  rowKey?: keyof T & string;
  selection?: SelectionMode;
  globalSearch?: boolean;
  globalSearchPlaceholder?: string;
  pageSize?: number;
  pageSizeOptions?: number[];
  exportable?: boolean;
  exportFilename?: string;
  emptyMessage?: string;
  responsiveBreakpoint?: string;
  stripedRows?: boolean;
  showGridlines?: boolean;
}
