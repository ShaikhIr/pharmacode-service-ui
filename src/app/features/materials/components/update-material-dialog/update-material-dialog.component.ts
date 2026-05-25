import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, map } from 'rxjs';
import { DialogModule } from 'primeng/dialog';
import { TranslateService } from '@ngx-translate/core';
import { ApiService } from '@core/http/api.service';
import { SpringPage } from '@core/models/page.model';
import { Plant } from '@core/models/plant.model';
import { Material } from '@core/models/material.model';
import { FieldOption } from '@shared/components/dynamic-form/models/field-config.model';
import { DynamicFormComponent } from '@shared/components/dynamic-form/dynamic-form.component';
import { UpdateMaterialRequest } from '../../services/materials.service';
import { updateMaterialFormSchema } from '../../configs/update-material-form.schema';

@Component({
  selector: 'app-update-material-dialog',
  standalone: true,
  imports: [CommonModule, DialogModule, DynamicFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p-dialog
      [(visible)]="open"
      [modal]="true"
      [closable]="!saving"
      [closeOnEscape]="!saving"
      [draggable]="false"
      [resizable]="false"
      [style]="{ width: '600px' }"
      [header]="header()"
      (onHide)="onHide()"
    >
      @if (open && material) {
        <app-dynamic-form
          [schema]="schema()"
          [initialValue]="initial()"
          [loading]="saving"
          (formSubmit)="onSubmit($any($event))"
          (formCancel)="close()"
        />
      }
    </p-dialog>
  `,
})
export class UpdateMaterialDialogComponent {
  private _open = signal(false);

  @Input() set visible(value: boolean) {
    this._open.set(value);
  }
  @Input() material: Material | null = null;
  @Input() saving = false;

  @Output() readonly visibleChange = new EventEmitter<boolean>();
  @Output() readonly save = new EventEmitter<{ id: number; request: UpdateMaterialRequest }>();

  private readonly t = inject(TranslateService);
  private readonly api = inject(ApiService);

  private readonly plantOptions$: Observable<FieldOption[]> = this.api
    .get<SpringPage<Plant>>('/plants', { params: { page: '0', size: '200', sort: 'name,asc' } })
    .pipe(map((page) => page.content.map((p) => ({ label: `${p.name} (${p.code})`, value: p.id }))));

  protected readonly schema = computed(() =>
    updateMaterialFormSchema(this.t, this.plantOptions$),
  );

  protected get open(): boolean {
    return this._open();
  }
  protected set open(value: boolean) {
    this._open.set(value);
    this.visibleChange.emit(value);
  }

  protected readonly initial = computed(() => ({
    materialCode: this.material?.materialCode ?? '',
    materialGroup: this.material?.materialGroup ?? '',
    description: this.material?.description ?? '',
    plantId: this.material?.plant?.id ?? null,
    decommissioned: this.material?.decommissioned ?? false,
  }));

  protected readonly header = computed(() =>
    this.material
      ? this.t.instant('materials.updateDialog.title', { code: this.material.materialCode })
      : this.t.instant('materials.updateDialog.titleDefault'),
  );

  protected onSubmit(payload: UpdateMaterialRequest): void {
    if (!this.material) return;
    this.save.emit({ id: this.material.id, request: payload });
  }

  protected onHide(): void {
    this.visibleChange.emit(false);
  }

  protected close(): void {
    this.open = false;
  }
}
