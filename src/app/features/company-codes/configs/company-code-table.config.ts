import { TranslateService } from '@ngx-translate/core';
import { TableConfig } from '@shared/components/data-table/models/table-config.model';
import { CompanyCode } from '@core/models/company-code.model';

export function createCompanyCodeTableConfig(t: TranslateService): TableConfig<CompanyCode> {
  return {
    columns: [
      {
        field: 'id',
        header: t.instant('companyCodes.columns.id'),
        sortable: true,
        width: '80px',
      },
      {
        field: 'code',
        header: t.instant('companyCodes.columns.code'),
        sortable: true,
        width: '150px',
      },
      {
        field: 'name',
        header: t.instant('companyCodes.columns.name'),
        sortable: true,
      },
      {
        field: 'createdAt',
        header: t.instant('companyCodes.columns.created'),
        sortable: true,
        width: '180px',
        type: 'datetime',
      },
    ],
    actions: [
      {
        key: 'edit',
        label: t.instant('companyCodes.actions.edit'),
        icon: 'pi pi-pencil',
      },
      {
        key: 'delete',
        label: t.instant('companyCodes.actions.delete'),
        icon: 'pi pi-trash',
        severity: 'danger',
      },
    ],
    globalSearchPlaceholder: t.instant('companyCodes.search'),
    emptyMessage: t.instant('companyCodes.empty'),
  };
}
