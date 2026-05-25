import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { TranslateService } from '@ngx-translate/core';
import { CompanyCode } from '@core/models/company-code.model';
import { DynamicFormComponent } from '@shared/components/dynamic-form/dynamic-form.component';
import { UpdateCompanyCodeRequest } from '../../services/company-codes.service';
import { updateCompanyCodeFormSchema } from '../../configs/update-company-code-form.schema';

@Component({
  selector: 'app-update-company-code-dialog',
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
      [style]="{ width: '500px' }"
      [header]="header()"
      (onHide)="onHide()"
    >
      @if (open && companyCode) {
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
export class UpdateCompanyCodeDialogComponent {
  private _open = signal(false);

  @Input() set visible(value: boolean) { this._open.set(value); }
  @Input() companyCode: CompanyCode | null = null;
  @Input() saving = false;

  @Output() readonly visibleChange = new EventEmitter<boolean>();
  @Output() readonly save = new EventEmitter<{ id: number; request: UpdateCompanyCodeRequest }>();

  private readonly t = inject(TranslateService);
  protected readonly schema = computed(() => updateCompanyCodeFormSchema(this.t));

  protected get open(): boolean { return this._open(); }
  protected set open(value: boolean) { this._open.set(value); this.visibleChange.emit(value); }

  protected readonly initial = computed(() => ({
    code: this.companyCode?.code ?? '',
    name: this.companyCode?.name ?? '',
  }));

  protected readonly header = computed(() =>
    this.companyCode
      ? this.t.instant('companyCodes.updateDialog.title', { name: this.companyCode.name })
      : this.t.instant('companyCodes.updateDialog.titleDefault'),
  );

  protected onSubmit(payload: UpdateCompanyCodeRequest): void {
    if (!this.companyCode) return;
    this.save.emit({ id: this.companyCode.id, request: payload });
  }

  protected onHide(): void { this.visibleChange.emit(false); }
  protected close(): void { this.open = false; }
}
