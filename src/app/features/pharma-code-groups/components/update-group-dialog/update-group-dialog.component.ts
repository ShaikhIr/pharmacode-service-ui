import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { TranslateService } from '@ngx-translate/core';
import { PharmaCodeGroup } from '@core/models/pharma-code.model';
import { DynamicFormComponent } from '@shared/components/dynamic-form/dynamic-form.component';
import { UpdatePharmaCodeGroupRequest } from '../../services/pharma-code-groups.service';
import { createGroupFormSchema } from '../../configs/create-group-form.schema';

@Component({
  selector: 'app-update-group-dialog',
  standalone: true,
  imports: [CommonModule, DialogModule, DynamicFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p-dialog [(visible)]="open" [modal]="true" [closable]="!saving" [closeOnEscape]="!saving" [draggable]="false" [resizable]="false" [style]="{ width: '580px' }" [header]="header()" (onHide)="onHide()">@if (open && group) { <app-dynamic-form [schema]="schema()" [initialValue]="initial()" [loading]="saving" (formSubmit)="onSubmit($any($event))" (formCancel)="close()" /> }</p-dialog>`,
})
export class UpdateGroupDialogComponent {
  private _open = signal(false);
  @Input() set visible(v: boolean) { this._open.set(v); }
  @Input() group: PharmaCodeGroup | null = null;
  @Input() saving = false;
  @Output() readonly visibleChange = new EventEmitter<boolean>();
  @Output() readonly save = new EventEmitter<{ id: number; request: UpdatePharmaCodeGroupRequest }>();
  private readonly t = inject(TranslateService);
  protected readonly schema = computed(() => createGroupFormSchema(this.t));
  protected get open() { return this._open(); }
  protected set open(v: boolean) { this._open.set(v); this.visibleChange.emit(v); }
  protected readonly initial = computed(() => ({ name: this.group?.name ?? '', displayName: this.group?.displayName ?? '' }));
  protected readonly header = computed(() => this.group ? this.t.instant('pharmaGroups.editTitle', { name: this.group.displayName }) : this.t.instant('pharmaGroups.editTitleDefault'));
  protected onSubmit(p: UpdatePharmaCodeGroupRequest) { if (!this.group) return; this.save.emit({ id: this.group.id, request: p }); }
  protected onHide() { this.visibleChange.emit(false); }
  protected close() { this.open = false; }
}
