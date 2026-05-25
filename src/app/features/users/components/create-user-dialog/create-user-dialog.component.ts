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
import { DialogModule } from 'primeng/dialog';
import { TranslateService } from '@ngx-translate/core';
import { DynamicFormComponent } from '@shared/components/dynamic-form/dynamic-form.component';
import { CreateUserRequest } from '../../services/users.service';
import { createUserFormSchema } from '../../configs/create-user-form.schema';

@Component({
  selector: 'app-create-user-dialog',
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
export class CreateUserDialogComponent {
  private _open = signal(false);

  @Input() set visible(value: boolean) {
    this._open.set(value);
  }
  @Input() saving = false;

  @Output() readonly visibleChange = new EventEmitter<boolean>();
  @Output() readonly save = new EventEmitter<CreateUserRequest>();

  private readonly t = inject(TranslateService);
  protected readonly schema = computed(() => createUserFormSchema(this.t));

  protected get open(): boolean {
    return this._open();
  }
  protected set open(value: boolean) {
    this._open.set(value);
    this.visibleChange.emit(value);
  }

  protected readonly header = computed(() => this.t.instant('users.createDialog.title'));

  protected onSubmit(payload: CreateUserRequest): void {
    this.save.emit(payload);
  }

  protected onHide(): void {
    this.visibleChange.emit(false);
  }

  protected close(): void {
    this.open = false;
  }
}
