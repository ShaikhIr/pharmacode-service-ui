import { TranslateService } from '@ngx-translate/core';
import { TableConfig } from '@shared/components/data-table/models/table-config.model';
import { Plant } from '@core/models/plant.model';

export function createPlantTableConfig(t: TranslateService): TableConfig<Plant> {
  return {
    columns: [
      {
        field: 'id',
        header: t.instant('plants.columns.id'),
        sortable: true,
        width: '80px',
      },
      {
        field: 'code',
        header: t.instant('plants.columns.code'),
        sortable: true,
        width: '140px',
      },
      {
        field: 'name',
        header: t.instant('plants.columns.name'),
        sortable: true,
      },
      {
        field: 'companyCode',
        header: t.instant('plants.columns.companyCode'),
        sortable: false,
        formatter: (value) => {
          const cc = value as { name: string; code: string } | null;
          return cc ? `${cc.name} (${cc.code})` : '—';
        },
      },
      {
        field: 'createdAt',
        header: t.instant('plants.columns.created'),
        sortable: true,
        width: '180px',
        type: 'datetime',
      },
    ],
    actions: [
      {
        key: 'edit',
        label: t.instant('plants.actions.edit'),
        icon: 'pi pi-pencil',
      },
      {
        key: 'delete',
        label: t.instant('plants.actions.delete'),
        icon: 'pi pi-trash',
        severity: 'danger',
      },
    ],
    globalSearchPlaceholder: t.instant('plants.search'),
    emptyMessage: t.instant('plants.empty'),
  };
}
