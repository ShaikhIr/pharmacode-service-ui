import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthFacade } from '@core/auth/auth.facade';
import { RoleName } from '@core/models/role.model';
import { PharmaCodeAllocation } from '@core/models/pharma-code.model';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { TableActionEvent } from '@shared/components/data-table/models/table-action.model';
import { DEFAULT_TABLE_QUERY, TableQuery } from '@shared/components/data-table/models/table-query.model';
import { PharmaCodesFacade } from '../../services/pharma-codes.facade';
import { AllocateCustomRequest, AllocateFromAvailableRequest, AllocateSequentialRequest, PharmaCodeActionRequest } from '../../services/pharma-codes.service';
import { createAllocationTableConfig } from '../../configs/allocation-table.config';
import { AllocateSequentialDialogComponent } from '../../components/allocate-sequential-dialog/allocate-sequential-dialog.component';
import { ActionDialogComponent } from '../../components/action-dialog/action-dialog.component';

type ActionType = 'block' | 'unblock' | 'unallocate' | 'approve' | 'reject';

@Component({
  selector: 'app-allocation-list',
  standalone: true,
  imports: [CommonModule, ButtonModule, TranslateModule, PageHeaderComponent, DataTableComponent, AllocateSequentialDialogComponent, ActionDialogComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './allocation-list.component.html',
  styleUrls: ['./allocation-list.component.scss'],
})
export class AllocationListComponent {
  protected readonly facade = inject(PharmaCodesFacade);
  private readonly t = inject(TranslateService);
  private readonly destroy = inject(DestroyRef);
  private readonly auth = inject(AuthFacade);

  protected readonly tableConfig = signal(createAllocationTableConfig(this.t));
  protected readonly allocateDialogOpen = signal(false);
  protected readonly actionDialogOpen = signal(false);
  protected readonly actionTarget = signal<PharmaCodeAllocation | null>(null);

  /** Only ADMIN and PACKAGING_DEV can allocate */
  protected readonly canAllocate = computed(() =>
    this.auth.hasAnyRole([RoleName.ADMIN, RoleName.PACKAGING_DEV]),
  );
  protected readonly actionType = signal<ActionType | null>(null);
  protected readonly actionTitle = signal('');
  protected readonly actionRemarksRequired = signal(false);

  private currentQuery: TableQuery = { ...DEFAULT_TABLE_QUERY };

  constructor() { this.t.onLangChange.pipe(takeUntilDestroyed(this.destroy)).subscribe(() => this.tableConfig.set(createAllocationTableConfig(this.t))); }

  onQueryChange(q: TableQuery): void { this.currentQuery = q; this.facade.load(q); }

  onAction(e: TableActionEvent<PharmaCodeAllocation>): void {
    this.actionTarget.set(e.row);
    this.actionType.set(e.key as ActionType);
    switch (e.key) {
      case 'block': this.actionTitle.set(this.t.instant('pharmaCodes.actions.blockTitle')); this.actionRemarksRequired.set(true); this.actionDialogOpen.set(true); break;
      case 'unblock': this.actionTitle.set(this.t.instant('pharmaCodes.actions.unblockTitle')); this.actionRemarksRequired.set(true); this.actionDialogOpen.set(true); break;
      case 'approve': this.actionTitle.set(this.t.instant('pharmaCodes.actions.approveTitle')); this.actionRemarksRequired.set(true); this.actionDialogOpen.set(true); break;
      case 'reject': this.actionTitle.set(this.t.instant('pharmaCodes.actions.rejectTitle')); this.actionRemarksRequired.set(true); this.actionDialogOpen.set(true); break;
    }
  }

  onAllocateSequential(r: AllocateSequentialRequest): void {
    this.facade.allocateSequential(r, this.currentQuery);
    if (!r.block) this.allocateDialogOpen.set(false);
  }

  onAllocateCustom(r: AllocateCustomRequest): void {
    this.facade.allocateCustom(r, this.currentQuery);
    if (!r.block) this.allocateDialogOpen.set(false);
  }

  onAllocateFromAvailable(r: AllocateFromAvailableRequest): void {
    this.facade.allocateFromAvailable(r, this.currentQuery);
    if (!r.block) this.allocateDialogOpen.set(false);
  }

  onActionSave(r: PharmaCodeActionRequest): void {
    const target = this.actionTarget();
    const type = this.actionType();
    if (!target || !type) return;
    switch (type) {
      case 'block': this.facade.block(target.id, r); break;
      case 'unblock': this.facade.unblock(target.id, r); break;
      case 'unallocate': this.facade.unallocate(target.id, r, this.currentQuery); break;
      case 'approve': this.facade.approve(target.id, r); break;
      case 'reject': this.facade.reject(target.id, r); break;
    }
    this.actionDialogOpen.set(false);
    this.actionTarget.set(null);
  }

  onActionDialogVisibility(v: boolean): void { this.actionDialogOpen.set(v); if (!v) this.actionTarget.set(null); }
  onAllocateDialogVisibility(v: boolean): void { this.allocateDialogOpen.set(v); }
  onRefresh(): void { this.facade.refresh(this.currentQuery); }
}
