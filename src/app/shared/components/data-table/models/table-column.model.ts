export type TableColumnType = 'text' | 'number' | 'date' | 'datetime' | 'boolean' | 'tag' | 'image' | 'custom';

export interface TableColumn<T = unknown> {
  field: string;
  header: string;
  type?: TableColumnType;
  sortable?: boolean;
  filterable?: boolean;
  filterType?: 'text' | 'numeric' | 'date' | 'select';
  filterOptions?: { label: string; value: unknown }[];
  width?: string;
  minWidth?: string;
  align?: 'left' | 'center' | 'right';
  hidden?: boolean;
  exportable?: boolean;
  /** Named template ref to project from the parent — used when type === 'custom'. */
  templateName?: string;
  /** Synchronous formatter applied to the cell value before rendering. */
  formatter?: (value: unknown, row: T) => string;
  /** Tag severity resolver — only used when type === 'tag'. */
  tagSeverity?: (value: unknown, row: T) => 'success' | 'info' | 'warning' | 'danger' | 'secondary';
}
