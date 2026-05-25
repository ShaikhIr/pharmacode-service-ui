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
import { Plant } from '@core/models/plant.model';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { TableActionEvent } from '@shared/components/data-table/models/table-action.model';
import {
  DEFAULT_TABLE_QUERY,
  TableQuery,
} from '@shared/components/data-table/models/table-query.model';
import { PlantsFacade } from '../../services/plants.facade';
import { CreatePlantRequest, UpdatePlantRequest } from '../../services/plants.service';
import { createPlantTableConfig } from '../../configs/plant-table.config';
import { CreatePlantDialogComponent } from '../../components/create-plant-dialog/create-plant-dialog.component';
import { UpdatePlantDialogComponent } from '../../components/update-plant-dialog/update-plant-dialog.component';

@Component({
  selector: 'app-plant-list',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    ConfirmDialogModule,
    TranslateModule,
    PageHeaderComponent,
    DataTableComponent,
    CreatePlantDialogComponent,
    UpdatePlantDialogComponent,
  ],
  providers: [ConfirmationService],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './plant-list.component.html',
  styleUrls: ['./plant-list.component.scss'],
})
export class PlantListComponent {
  protected readonly facade = inject(PlantsFacade);
  private readonly t = inject(TranslateService);
  private readonly destroy = inject(DestroyRef);
  private readonly confirmService = inject(ConfirmationService);

  protected readonly tableConfig = signal(createPlantTableConfig(this.t));

  protected readonly editing = signal<Plant | null>(null);
  protected readonly updateDialogOpen = computed(() => this.editing() !== null);
  protected readonly createDialogOpen = signal(false);

  private currentQuery: TableQuery = { ...DEFAULT_TABLE_QUERY };

  constructor() {
    this.t.onLangChange.pipe(takeUntilDestroyed(this.destroy)).subscribe(() => {
      this.tableConfig.set(createPlantTableConfig(this.t));
    });
  }

  onQueryChange(query: TableQuery): void {
    this.currentQuery = query;
    this.facade.load(query);
  }

  onAction(event: TableActionEvent<Plant>): void {
    if (event.key === 'edit') {
      this.editing.set(event.row);
    } else if (event.key === 'delete') {
      this.confirmDelete(event.row);
    }
  }

  onCreatePlant(): void {
    this.createDialogOpen.set(true);
  }

  onCreateSave(request: CreatePlantRequest): void {
    this.facade.create(request);
    this.createDialogOpen.set(false);
  }

  onCreateDialogVisibility(visible: boolean): void {
    this.createDialogOpen.set(visible);
  }

  onUpdateSave(payload: { id: number; request: UpdatePlantRequest }): void {
    this.facade.update(payload.id, payload.request);
    this.editing.set(null);
  }

  onUpdateDialogVisibility(visible: boolean): void {
    if (!visible) this.editing.set(null);
  }

  confirmDelete(plant: Plant): void {
    this.confirmService.confirm({
      message: this.t.instant('plants.deleteConfirm.message', { name: plant.name }),
      header: this.t.instant('plants.deleteConfirm.header'),
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: this.t.instant('plants.deleteConfirm.accept'),
      rejectLabel: this.t.instant('plants.deleteConfirm.reject'),
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.facade.delete(plant.id, plant.name);
      },
    });
  }

  onRefresh(): void {
    this.facade.refresh(this.currentQuery);
  }
}
