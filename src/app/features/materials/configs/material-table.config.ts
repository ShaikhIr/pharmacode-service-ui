import { TranslateService } from '@ngx-translate/core';
import { TableConfig } from '@shared/components/data-table/models/table-config.model';
import { Material } from '@core/models/material.model';

export function createMaterialTableConfig(t: TranslateService): TableConfig<Material> {
  return {
    columns: [
      {
        field: 'id',
        header: t.instant('materials.columns.id'),
        sortable: true,
        width: '70px',
      },
      {
        field: 'materialCode',
        header: t.instant('materials.columns.materialCode'),
        sortable: true,
        width: '140px',
      },
      {
        field: 'materialGroup',
        header: t.instant('materials.columns.materialGroup'),
        sortable: true,
        width: '160px',
      },
      {
        field: 'description',
        header: t.instant('materials.columns.description'),
        sortable: true,
      },
      {
        field: 'plant',
        header: t.instant('materials.columns.plant'),
        sortable: false,
        width: '180px',
        formatter: (value) => {
          const ref = value as { name: string; code: string } | null;
          return ref ? `${ref.name} (${ref.code})` : '—';
        },
      },
      {
        field: 'pharmaCode',
        header: 'Pharma Code',
        sortable: false,
        width: '120px',
      },
      {
        field: 'pharmaCodeGroup',
        header: 'Group',
        sortable: false,
        width: '140px',
      },
      {
        field: 'barcodeImage',
        header: 'Barcode',
        sortable: false,
        width: '140px',
        type: 'image',
      },
      {
        field: 'decommissioned',
        header: 'Status',
        sortable: true,
        width: '140px',
        type: 'tag',
        formatter: (value) => value ? 'Inactive' : 'Active',
        tagSeverity: (value) => value ? 'danger' : 'success',
      },
      {
        field: 'createdAt',
        header: t.instant('materials.columns.created'),
        sortable: true,
        width: '180px',
        type: 'datetime',
      },
    ],
    actions: [
      {
        key: 'edit',
        label: t.instant('materials.actions.edit'),
        icon: 'pi pi-pencil',
      },
      {
        key: 'delete',
        label: t.instant('materials.actions.delete'),
        icon: 'pi pi-trash',
        severity: 'danger',
      },
    ],
    globalSearchPlaceholder: t.instant('materials.search'),
    emptyMessage: t.instant('materials.empty'),
  };
}
