import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ConfirmationService } from 'primeng/api';
import { PharmaCodeGroup } from '@core/models/pharma-code.model';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { TableActionEvent } from '@shared/components/data-table/models/table-action.model';
import { DEFAULT_TABLE_QUERY, TableQuery } from '@shared/components/data-table/models/table-query.model';
import { PharmaCodeGroupsFacade } from '../../services/pharma-code-groups.facade';
import { CreatePharmaCodeGroupRequest, UpdatePharmaCodeGroupRequest } from '../../services/pharma-code-groups.service';
import { createGroupTableConfig } from '../../configs/group-table.config';
import { CreateGroupDialogComponent } from '../../components/create-group-dialog/create-group-dialog.component';
import { UpdateGroupDialogComponent } from '../../components/update-group-dialog/update-group-dialog.component';
import { DigitOptionsDialogComponent } from '../../components/digit-options-dialog/digit-options-dialog.component';

@Component({
  selector: 'app-group-list',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    ConfirmDialogModule,
    TranslateModule,
    PageHeaderComponent,
    DataTableComponent,
    CreateGroupDialogComponent,
    UpdateGroupDialogComponent,
    DigitOptionsDialogComponent,
  ],
  providers: [ConfirmationService],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './group-list.component.html',
  styleUrls: ['./group-list.component.scss'],
})
export class GroupListComponent {
  protected readonly facade = inject(PharmaCodeGroupsFacade);
  private readonly t = inject(TranslateService);
  private readonly destroy = inject(DestroyRef);
  private readonly confirmService = inject(ConfirmationService);
  protected readonly tableConfig = signal(createGroupTableConfig(this.t));
  protected readonly editing = signal<PharmaCodeGroup | null>(null);
  protected readonly updateDialogOpen = computed(() => this.editing() !== null);
  protected readonly createDialogOpen = signal(false);
  protected readonly managingOptions = signal<PharmaCodeGroup | null>(null);
  protected readonly optionsDialogOpen = computed(() => this.managingOptions() !== null);
  private currentQuery: TableQuery = { ...DEFAULT_TABLE_QUERY };

  constructor() {
    this.t.onLangChange.pipe(takeUntilDestroyed(this.destroy)).subscribe(() =>
      this.tableConfig.set(createGroupTableConfig(this.t)),
    );
  }

  onQueryChange(q: TableQuery): void {
    this.currentQuery = q;
    this.facade.load(q);
  }

  onAction(e: TableActionEvent<PharmaCodeGroup>): void {
    if (e.key === 'edit') this.editing.set(e.row);
    else if (e.key === 'delete') this.confirmDelete(e.row);
    else if (e.key === 'manage-options') this.managingOptions.set(e.row);
  }

  onCreate(): void {
    this.createDialogOpen.set(true);
  }

  onCreateSave(r: CreatePharmaCodeGroupRequest): void {
    this.facade.create(r);
    this.createDialogOpen.set(false);
  }

  onCreateDialogVisibility(v: boolean): void {
    this.createDialogOpen.set(v);
  }

  onUpdateSave(p: { id: number; request: UpdatePharmaCodeGroupRequest }): void {
    this.facade.update(p.id, p.request);
    this.editing.set(null);
  }

  onUpdateDialogVisibility(v: boolean): void {
    if (!v) this.editing.set(null);
  }

  onOptionsDialogVisibility(v: boolean): void {
    if (!v) this.managingOptions.set(null);
  }

  onGroupUpdated(updated: PharmaCodeGroup): void {
    // Update the group in the list with fresh digit options
    this.facade.updateInList(updated);
    this.managingOptions.set(updated);
  }

  confirmDelete(g: PharmaCodeGroup): void {
    this.confirmService.confirm({
      message: this.t.instant('pharmaGroups.deleteConfirm.message', { name: g.displayName }),
      header: this.t.instant('pharmaGroups.deleteConfirm.header'),
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: this.t.instant('common.delete'),
      rejectLabel: this.t.instant('common.cancel'),
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => this.facade.delete(g.id, g.displayName),
    });
  }

  onRefresh(): void {
    this.facade.refresh(this.currentQuery);
  }
}
