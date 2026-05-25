import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { TranslateService } from '@ngx-translate/core';
import { DynamicFormComponent } from '@shared/components/dynamic-form/dynamic-form.component';
import { CreatePharmaCodeGroupRequest } from '../../services/pharma-code-groups.service';
import { createGroupFormSchema } from '../../configs/create-group-form.schema';

@Component({
  selector: 'app-create-group-dialog',
  standalone: true,
  imports: [CommonModule, DialogModule, DynamicFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p-dialog [(visible)]="open" [modal]="true" [closable]="!saving" [closeOnEscape]="!saving" [draggable]="false" [resizable]="false" [style]="{ width: '580px' }" [header]="header()" (onHide)="onHide()">@if (open) { <app-dynamic-form [schema]="schema()" [loading]="saving" (formSubmit)="onSubmit($any($event))" (formCancel)="close()" /> }</p-dialog>`,
})
export class CreateGroupDialogComponent {
  private _open = signal(false);
  @Input() set visible(v: boolean) { this._open.set(v); }
  @Input() saving = false;
  @Output() readonly visibleChange = new EventEmitter<boolean>();
  @Output() readonly save = new EventEmitter<CreatePharmaCodeGroupRequest>();
  private readonly t = inject(TranslateService);
  protected readonly schema = computed(() => createGroupFormSchema(this.t));
  protected get open() { return this._open(); }
  protected set open(v: boolean) { this._open.set(v); this.visibleChange.emit(v); }
  protected readonly header = computed(() => this.t.instant('pharmaGroups.createTitle'));
  protected onSubmit(p: CreatePharmaCodeGroupRequest) { this.save.emit(p); }
  protected onHide() { this.visibleChange.emit(false); }
  protected close() { this.open = false; }
}
