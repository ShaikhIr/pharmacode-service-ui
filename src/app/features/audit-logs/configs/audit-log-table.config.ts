import { TranslateService } from '@ngx-translate/core';
import { TableConfig } from '@shared/components/data-table/models/table-config.model';
import { AuditLog } from '@core/models/audit-log.model';

export function createAuditLogTableConfig(t: TranslateService): TableConfig<AuditLog> {
  return {
    columns: [
      {
        field: 'performedAt',
        header: t.instant('auditLogs.columns.date'),
        sortable: true,
        width: '180px',
        type: 'datetime',
      },
      {
        field: 'performedBy.username' as keyof AuditLog & string,
        header: t.instant('auditLogs.columns.user'),
        sortable: false,
        width: '140px',
      },
      {
        field: 'entityType',
        header: t.instant('auditLogs.columns.entity'),
        sortable: true,
        width: '180px',
      },
      {
        field: 'action',
        header: t.instant('auditLogs.columns.action'),
        sortable: true,
        width: '120px',
      },
      {
        field: 'remarks',
        header: t.instant('auditLogs.columns.remarks'),
        sortable: false,
      },
    ],
    actions: [
      {
        key: 'detail',
        label: t.instant('auditLogs.actions.viewDetail'),
        icon: 'pi pi-eye',
      },
    ],
    globalSearch: false,
    emptyMessage: t.instant('auditLogs.empty'),
  };
}
