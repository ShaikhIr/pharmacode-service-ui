import { TranslateService } from '@ngx-translate/core';
import { TableConfig } from '@shared/components/data-table/models/table-config.model';
import { PharmaCodeGroup } from '@core/models/pharma-code.model';

export function createGroupTableConfig(t: TranslateService): TableConfig<PharmaCodeGroup> {
  return {
    columns: [
      { field: 'id', header: t.instant('pharmaGroups.columns.id'), sortable: true, width: '70px' },
      { field: 'displayName', header: t.instant('pharmaGroups.columns.displayName'), sortable: true },
      { field: 'name', header: t.instant('pharmaGroups.columns.name'), sortable: true, width: '150px' },
      {
        field: 'digitOptions',
        header: t.instant('pharmaGroups.columns.digitOptions'),
        sortable: false,
        width: '200px',
        formatter: (value) => {
          const opts = value as { digits: number }[] | null;
          if (!opts || opts.length === 0) return '—';
          return opts.map((o) => `${o.digits}-digit`).join(', ');
        },
      },
    ],
    actions: [
      { key: 'manage-options', label: t.instant('pharmaGroups.actions.manageOptions'), icon: 'pi pi-list' },
      { key: 'edit', label: t.instant('common.edit'), icon: 'pi pi-pencil' },
      { key: 'delete', label: t.instant('common.delete'), icon: 'pi pi-trash', severity: 'danger' },
    ],
    globalSearchPlaceholder: t.instant('pharmaGroups.search'),
    emptyMessage: t.instant('pharmaGroups.empty'),
  };
}
