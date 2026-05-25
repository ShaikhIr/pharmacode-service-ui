import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { TranslateService } from '@ngx-translate/core';
import { DynamicFormComponent } from '@shared/components/dynamic-form/dynamic-form.component';
import { CreateCompanyCodeRequest } from '../../services/company-codes.service';
import { createCompanyCodeFormSchema } from '../../configs/create-company-code-form.schema';

@Component({
  selector: 'app-create-company-code-dialog',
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
export class CreateCompanyCodeDialogComponent {
  private _open = signal(false);

  @Input() set visible(value: boolean) { this._open.set(value); }
  @Input() saving = false;

  @Output() readonly visibleChange = new EventEmitter<boolean>();
  @Output() readonly save = new EventEmitter<CreateCompanyCodeRequest>();

  private readonly t = inject(TranslateService);
  protected readonly schema = computed(() => createCompanyCodeFormSchema(this.t));

  protected get open(): boolean { return this._open(); }
  protected set open(value: boolean) { this._open.set(value); this.visibleChange.emit(value); }

  protected readonly header = computed(() => this.t.instant('companyCodes.createDialog.title'));

  protected onSubmit(payload: CreateCompanyCodeRequest): void { this.save.emit(payload); }
  protected onHide(): void { this.visibleChange.emit(false); }
  protected close(): void { this.open = false; }
}
