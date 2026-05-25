import { RoleName } from '@core/models/role.model';

export type TableActionSeverity =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'info'
  | 'warning'
  | 'danger';

export interface TableAction<T = unknown> {
  key: string;
  label?: string;
  icon: string;
  tooltip?: string;
  severity?: TableActionSeverity;
  roles?: RoleName[];
  visibleIf?: (row: T) => boolean;
  disabledIf?: (row: T) => boolean;
  confirm?: {
    header?: string;
    message: string;
    icon?: string;
    acceptLabel?: string;
    rejectLabel?: string;
  };
}

export interface TableActionEvent<T = unknown> {
  key: string;
  row: T;
}
