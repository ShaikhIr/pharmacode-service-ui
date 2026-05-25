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
import { CompanyCode } from '@core/models/company-code.model';
import { Plant } from '@core/models/plant.model';
import { FieldOption } from '@shared/components/dynamic-form/models/field-config.model';
import { DynamicFormComponent } from '@shared/components/dynamic-form/dynamic-form.component';
import { UpdatePlantRequest } from '../../services/plants.service';
import { updatePlantFormSchema } from '../../configs/update-plant-form.schema';

@Component({
  selector: 'app-update-plant-dialog',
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
      [style]="{ width: '560px' }"
      [header]="header()"
      (onHide)="onHide()"
    >
      @if (open && currentPlant) {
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
export class UpdatePlantDialogComponent {
  private _open = signal(false);
  private _plant = signal<Plant | null>(null);

  @Input() set visible(value: boolean) {
    this._open.set(value);
  }
  @Input() set plant(value: Plant | null) {
    this._plant.set(value);
  }
  @Input() saving = false;

  @Output() readonly visibleChange = new EventEmitter<boolean>();
  @Output() readonly save = new EventEmitter<{ id: number; request: UpdatePlantRequest }>();

  private readonly t = inject(TranslateService);
  private readonly api = inject(ApiService);

  private readonly companyCodeOptions$: Observable<FieldOption[]> = this.api
    .get<SpringPage<CompanyCode>>('/company-codes', { params: { page: '0', size: '200', sort: 'name,asc' } })
    .pipe(
      map((page) =>
        page.content.map((cc) => ({ label: `${cc.name} (${cc.code})`, value: cc.id })),
      ),
    );

  protected readonly schema = computed(() => updatePlantFormSchema(this.t, this.companyCodeOptions$));

  protected get open(): boolean {
    return this._open();
  }
  protected set open(value: boolean) {
    this._open.set(value);
    this.visibleChange.emit(value);
  }

  protected get currentPlant(): Plant | null {
    return this._plant();
  }

  protected readonly initial = computed(() => {
    const p = this._plant();
    return {
      code: p?.code ?? '',
      name: p?.name ?? '',
      companyCodeId: p?.companyCode?.id ?? null,
    };
  });

  protected readonly header = computed(() => {
    const p = this._plant();
    return p
      ? this.t.instant('plants.updateDialog.title', { name: p.name })
      : this.t.instant('plants.updateDialog.titleDefault');
  });

  protected onSubmit(payload: UpdatePlantRequest): void {
    const p = this._plant();
    if (!p) return;
    this.save.emit({ id: p.id, request: payload });
  }

  protected onHide(): void {
    this.visibleChange.emit(false);
  }

  protected close(): void {
    this.open = false;
  }
}
