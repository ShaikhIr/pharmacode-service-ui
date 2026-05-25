import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ConfirmationService } from 'primeng/api';
import { Material } from '@core/models/material.model';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { TableActionEvent } from '@shared/components/data-table/models/table-action.model';
import {
  DEFAULT_TABLE_QUERY,
  TableQuery,
} from '@shared/components/data-table/models/table-query.model';
import { MaterialsFacade } from '../../services/materials.facade';
import { CreateMaterialRequest, UpdateMaterialRequest } from '../../services/materials.service';
import { createMaterialTableConfig } from '../../configs/material-table.config';
import { CreateMaterialDialogComponent } from '../../components/create-material-dialog/create-material-dialog.component';
import { UpdateMaterialDialogComponent } from '../../components/update-material-dialog/update-material-dialog.component';

@Component({
  selector: 'app-material-list',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    ConfirmDialogModule,
    TranslateModule,
    PageHeaderComponent,
    DataTableComponent,
    CreateMaterialDialogComponent,
    UpdateMaterialDialogComponent,
  ],
  providers: [ConfirmationService],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './material-list.component.html',
  styleUrls: ['./material-list.component.scss'],
})
export class MaterialListComponent {
  protected readonly facade = inject(MaterialsFacade);
  private readonly t = inject(TranslateService);
  private readonly destroy = inject(DestroyRef);
  private readonly confirmService = inject(ConfirmationService);

  protected readonly tableConfig = signal(createMaterialTableConfig(this.t));

  protected readonly editing = signal<Material | null>(null);
  protected readonly updateDialogOpen = computed(() => this.editing() !== null);
  protected readonly createDialogOpen = signal(false);

  private currentQuery: TableQuery = { ...DEFAULT_TABLE_QUERY };

  constructor() {
    this.t.onLangChange.pipe(takeUntilDestroyed(this.destroy)).subscribe(() => {
      this.tableConfig.set(createMaterialTableConfig(this.t));
    });
  }

  onQueryChange(query: TableQuery): void {
    this.currentQuery = query;
    this.facade.load(query);
  }

  onAction(event: TableActionEvent<Material>): void {
    if (event.key === 'edit') {
      this.editing.set(event.row);
    } else if (event.key === 'delete') {
      this.confirmDelete(event.row);
    }
  }

  onCreateMaterial(): void {
    this.createDialogOpen.set(true);
  }

  onCreateSave(request: CreateMaterialRequest): void {
    this.facade.create(request);
    this.createDialogOpen.set(false);
  }

  onCreateDialogVisibility(visible: boolean): void {
    this.createDialogOpen.set(visible);
  }

  onUpdateSave(payload: { id: number; request: UpdateMaterialRequest }): void {
    this.facade.update(payload.id, payload.request);
    this.editing.set(null);
  }

  onUpdateDialogVisibility(visible: boolean): void {
    if (!visible) this.editing.set(null);
  }

  confirmDelete(material: Material): void {
    this.confirmService.confirm({
      message: this.t.instant('materials.deleteConfirm.message', { code: material.materialCode }),
      header: this.t.instant('materials.deleteConfirm.header'),
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: this.t.instant('materials.deleteConfirm.accept'),
      rejectLabel: this.t.instant('materials.deleteConfirm.reject'),
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.facade.delete(material.id, material.materialCode);
      },
    });
  }

  onRefresh(): void {
    this.facade.refresh(this.currentQuery);
  }
}
