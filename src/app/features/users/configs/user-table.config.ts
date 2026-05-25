import { TranslateService } from '@ngx-translate/core';
import { RoleName } from '@core/models/role.model';
import { User } from '@core/models/user.model';
import { TableConfig } from '@shared/components/data-table/models/table-config.model';

/**
 * Built lazily so headers/labels/empty messages can pull live translations.
 * Pass the active TranslateService at construction; recreate when language changes.
 */
export function createUserTableConfig(t: TranslateService): TableConfig<User> {
  return {
    columns: [
      { field: 'id', header: t.instant('users.columns.id'), sortable: true, width: '80px', align: 'right' },
      { field: 'username', header: t.instant('users.columns.username'), sortable: true },
      {
        field: 'firstName',
        header: t.instant('users.columns.name'),
        sortable: true,
        formatter: (_value, row) => `${row.firstName} ${row.lastName}`.trim(),
      },
      { field: 'email', header: t.instant('users.columns.email'), sortable: true },
      {
        field: 'enabled',
        header: t.instant('users.columns.status'),
        type: 'tag',
        align: 'center',
        width: '120px',
        formatter: (value) =>
          t.instant(value ? 'users.status.active' : 'users.status.disabled'),
        tagSeverity: (value) => (value ? 'success' : 'danger'),
      },
      {
        field: 'roles',
        header: t.instant('users.columns.roles'),
        type: 'custom',
        templateName: 'roles',
        exportable: false,
      },
      {
        field: 'createdAt',
        header: t.instant('users.columns.created'),
        type: 'date',
        sortable: true,
        width: '140px',
      },
    ],
    actions: [
      {
        key: 'assign-roles',
        icon: 'pi pi-user-edit',
        tooltip: t.instant('users.actions.assignRoles'),
        severity: 'primary',
        roles: [RoleName.ADMIN],
      },
    ],
    rowKey: 'id',
    globalSearch: true,
    globalSearchPlaceholder: t.instant('users.search'),
    pageSize: 20,
    pageSizeOptions: [10, 20, 50, 100],
    exportable: true,
    exportFilename: 'users',
    emptyMessage: t.instant('users.empty'),
    stripedRows: true,
  };
}
