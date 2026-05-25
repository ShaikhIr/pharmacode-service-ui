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
import { FieldOption } from '@shared/components/dynamic-form/models/field-config.model';
import { DynamicFormComponent } from '@shared/components/dynamic-form/dynamic-form.component';
import { CreatePlantRequest } from '../../services/plants.service';
import { createPlantFormSchema } from '../../configs/create-plant-form.schema';

@Component({
  selector: 'app-create-plant-dialog',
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
      @if (open) {
        <app-dynamic-form
          [schema]="schema()"
          [loading]="saving"
          (formSubmit)="onSubmit($any($event))"
          (formCancel)="close()"
        />
      }
    </p-dialog>
  `,
})
export class CreatePlantDialogComponent {
  private _open = signal(false);

  @Input() set visible(value: boolean) {
    this._open.set(value);
  }
  @Input() saving = false;

  @Output() readonly visibleChange = new EventEmitter<boolean>();
  @Output() readonly save = new EventEmitter<CreatePlantRequest>();

  private readonly t = inject(TranslateService);
  private readonly api = inject(ApiService);

  private readonly companyCodeOptions$: Observable<FieldOption[]> = this.api
    .get<SpringPage<CompanyCode>>('/company-codes', { params: { page: '0', size: '200', sort: 'name,asc' } })
    .pipe(
      map((page) =>
        page.content.map((cc) => ({ label: `${cc.name} (${cc.code})`, value: cc.id })),
      ),
    );

  protected readonly schema = computed(() => createPlantFormSchema(this.t, this.companyCodeOptions$));

  protected get open(): boolean {
    return this._open();
  }
  protected set open(value: boolean) {
    this._open.set(value);
    this.visibleChange.emit(value);
  }

  protected readonly header = computed(() => this.t.instant('plants.createDialog.title'));

  protected onSubmit(payload: CreatePlantRequest): void {
    this.save.emit(payload);
  }

  protected onHide(): void {
    this.visibleChange.emit(false);
  }

  protected close(): void {
    this.open = false;
  }
}
