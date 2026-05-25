import { TranslateService } from '@ngx-translate/core';
import { TableConfig } from '@shared/components/data-table/models/table-config.model';
import { PharmaCodeAllocation } from '@core/models/pharma-code.model';
import { RoleName } from '@core/models/role.model';

export function createAllocationTableConfig(t: TranslateService): TableConfig<PharmaCodeAllocation> {
  return {
    columns: [
      { field: 'pharmaCode', header: t.instant('pharmaCodes.columns.pharmaCode'), sortable: true, width: '120px', filterable: true, filterType: 'text' },
      { field: 'barcodeImage', header: 'Barcode', sortable: false, width: '140px', type: 'image' },
      { field: 'group', header: t.instant('pharmaCodes.columns.group'), sortable: false, width: '140px', formatter: (v) => { const g = v as { displayName: string } | null; return g?.displayName ?? '—'; } },
      { field: 'status', header: t.instant('pharmaCodes.columns.status'), sortable: true, width: '120px', type: 'tag', filterable: true, filterType: 'select', filterOptions: [{ label: 'Allocated', value: 'ALLOCATED' }, { label: 'Blocked', value: 'BLOCKED' }, { label: 'Available', value: 'AVAILABLE' }], tagSeverity: (v) => { switch (v) { case 'ALLOCATED': return 'success'; case 'BLOCKED': return 'danger'; default: return 'info'; } } },
      { field: 'approvalStatus', header: t.instant('pharmaCodes.columns.approval'), sortable: true, width: '120px', type: 'tag', filterable: true, filterType: 'select', filterOptions: [{ label: 'Pending', value: 'PENDING' }, { label: 'Approved', value: 'APPROVED' }, { label: 'Rejected', value: 'REJECTED' }], tagSeverity: (v) => { switch (v) { case 'APPROVED': return 'success'; case 'REJECTED': return 'danger'; default: return 'warning'; } } },
      { field: 'productName', header: 'Material Description', sortable: true, filterable: true, filterType: 'text' },
      { field: 'sapMaterialCode', header: 'Material Code', sortable: true, width: '140px', filterable: true, filterType: 'text' },
      { field: 'assignedBy', header: t.instant('pharmaCodes.columns.assignedBy'), sortable: false, width: '140px', formatter: (v) => { const u = v as { firstName: string; lastName: string } | null; return u ? `${u.firstName} ${u.lastName}` : '—'; } },
      { field: 'assignedAt', header: t.instant('pharmaCodes.columns.date'), sortable: true, width: '160px', type: 'datetime' },
      { field: 'remarks', header: 'Remarks', sortable: false, width: '200px' },
    ],
    actions: [
      { key: 'block', label: t.instant('pharmaCodes.actions.block'), icon: 'pi pi-ban', severity: 'warning', roles: [RoleName.ADMIN, RoleName.PACKAGING_DEV], visibleIf: (r) => r.status === 'ALLOCATED' },
      { key: 'unblock', label: t.instant('pharmaCodes.actions.unblock'), icon: 'pi pi-check-circle', roles: [RoleName.ADMIN, RoleName.PACKAGING_DEV], visibleIf: (r) => r.status === 'BLOCKED' },
      { key: 'approve', label: t.instant('pharmaCodes.actions.approve'), icon: 'pi pi-check', severity: 'success', roles: [RoleName.ADMIN, RoleName.PACKAGING_DEV], visibleIf: (r) => r.approvalStatus === 'PENDING' },
      { key: 'reject', label: t.instant('pharmaCodes.actions.reject'), icon: 'pi pi-times', severity: 'danger', roles: [RoleName.ADMIN, RoleName.PACKAGING_DEV], visibleIf: (r) => r.approvalStatus === 'PENDING' },
    ],
    globalSearchPlaceholder: t.instant('pharmaCodes.search'),
    emptyMessage: t.instant('pharmaCodes.empty'),
    exportable: true,
    exportFilename: 'pharma-code-allocations',
  };
}
