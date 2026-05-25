import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ConfirmationService } from 'primeng/api';
import { CompanyCode } from '@core/models/company-code.model';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { TableActionEvent } from '@shared/components/data-table/models/table-action.model';
import { DEFAULT_TABLE_QUERY, TableQuery } from '@shared/components/data-table/models/table-query.model';
import { CompanyCodesFacade } from '../../services/company-codes.facade';
import { CreateCompanyCodeRequest, UpdateCompanyCodeRequest } from '../../services/company-codes.service';
import { createCompanyCodeTableConfig } from '../../configs/company-code-table.config';
import { CreateCompanyCodeDialogComponent } from '../../components/create-company-code-dialog/create-company-code-dialog.component';
import { UpdateCompanyCodeDialogComponent } from '../../components/update-company-code-dialog/update-company-code-dialog.component';

@Component({
  selector: 'app-company-code-list',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    ConfirmDialogModule,
    TranslateModule,
    PageHeaderComponent,
    DataTableComponent,
    CreateCompanyCodeDialogComponent,
    UpdateCompanyCodeDialogComponent,
  ],
  providers: [ConfirmationService],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './company-code-list.component.html',
  styleUrls: ['./company-code-list.component.scss'],
})
export class CompanyCodeListComponent {
  protected readonly facade = inject(CompanyCodesFacade);
  private readonly t = inject(TranslateService);
  private readonly destroy = inject(DestroyRef);
  private readonly confirmService = inject(ConfirmationService);

  protected readonly tableConfig = signal(createCompanyCodeTableConfig(this.t));
  protected readonly editing = signal<CompanyCode | null>(null);
  protected readonly updateDialogOpen = computed(() => this.editing() !== null);
  protected readonly createDialogOpen = signal(false);

  private currentQuery: TableQuery = { ...DEFAULT_TABLE_QUERY };

  constructor() {
    this.t.onLangChange.pipe(takeUntilDestroyed(this.destroy)).subscribe(() => {
      this.tableConfig.set(createCompanyCodeTableConfig(this.t));
    });
  }

  onQueryChange(query: TableQuery): void {
    this.currentQuery = query;
    this.facade.load(query);
  }

  onAction(event: TableActionEvent<CompanyCode>): void {
    if (event.key === 'edit') this.editing.set(event.row);
    else if (event.key === 'delete') this.confirmDelete(event.row);
  }

  onCreateCompanyCode(): void { this.createDialogOpen.set(true); }

  onCreateSave(request: CreateCompanyCodeRequest): void {
    this.facade.create(request);
    this.createDialogOpen.set(false);
  }

  onCreateDialogVisibility(visible: boolean): void { this.createDialogOpen.set(visible); }

  onUpdateSave(payload: { id: number; request: UpdateCompanyCodeRequest }): void {
    this.facade.update(payload.id, payload.request);
    this.editing.set(null);
  }

  onUpdateDialogVisibility(visible: boolean): void {
    if (!visible) this.editing.set(null);
  }

  confirmDelete(companyCode: CompanyCode): void {
    this.confirmService.confirm({
      message: this.t.instant('companyCodes.deleteConfirm.message', { name: companyCode.name }),
      header: this.t.instant('companyCodes.deleteConfirm.header'),
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: this.t.instant('companyCodes.deleteConfirm.accept'),
      rejectLabel: this.t.instant('companyCodes.deleteConfirm.reject'),
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => this.facade.delete(companyCode.id, companyCode.name),
    });
  }

  onRefresh(): void { this.facade.refresh(this.currentQuery); }
}
