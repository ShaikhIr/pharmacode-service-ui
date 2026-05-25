import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Validators } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { TranslateService } from '@ngx-translate/core';
import { FormSchema } from '@shared/components/dynamic-form/models/form-schema.model';
import { DynamicFormComponent } from '@shared/components/dynamic-form/dynamic-form.component';
import { PharmaCodeActionRequest } from '../../services/pharma-codes.service';

@Component({
  selector: 'app-action-dialog',
  standalone: true,
  imports: [CommonModule, DialogModule, DynamicFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p-dialog [(visible)]="open" [modal]="true" [closable]="!saving" [closeOnEscape]="!saving" [draggable]="false" [resizable]="false" [style]="{ width: '480px' }" [header]="title" (onHide)="onHide()">@if (open) { <app-dynamic-form [schema]="schema()" [loading]="saving" (formSubmit)="onSubmit($any($event))" (formCancel)="close()" /> }</p-dialog>`,
})
export class ActionDialogComponent {
  private _open = signal(false);
  @Input() set visible(v: boolean) { this._open.set(v); }
  @Input() saving = false;
  @Input() title = '';
  @Input() remarksRequired = false;
  @Output() readonly visibleChange = new EventEmitter<boolean>();
  @Output() readonly save = new EventEmitter<PharmaCodeActionRequest>();

  private readonly t = inject(TranslateService);

  protected readonly schema = computed((): FormSchema => ({
    sections: [{ fields: [
      { name: 'remarks', type: 'textarea', label: this.t.instant('pharmaCodes.actionDialog.remarks'), placeholder: this.t.instant('pharmaCodes.actionDialog.remarksPlaceholder'), required: this.remarksRequired, maxLength: 500, rows: 3, validators: this.remarksRequired ? [Validators.required, Validators.maxLength(500)] : [Validators.maxLength(500)] },
    ] }],
    submitLabel: this.t.instant('common.confirm'),
    cancelLabel: this.t.instant('common.cancel'),
  }));

  protected get open() { return this._open(); }
  protected set open(v: boolean) { this._open.set(v); this.visibleChange.emit(v); }
  protected onSubmit(p: PharmaCodeActionRequest) { this.save.emit(p); }
  protected onHide() { this.visibleChange.emit(false); }
  protected close() { this.open = false; }
}
