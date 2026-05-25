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
import { User } from '@core/models/user.model';
import { RoleName } from '@core/models/role.model';
import { DynamicFormComponent } from '@shared/components/dynamic-form/dynamic-form.component';
import { createUserRolesSchema } from '../../configs/user-roles-form.schema';

interface RolesPayload {
  roles: RoleName[];
}

@Component({
  selector: 'app-user-roles-dialog',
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
      [style]="{ width: '480px' }"
      [header]="header()"
      (onHide)="onHide()"
    >
      @if (open && user) {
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
export class UserRolesDialogComponent {
  private _open = signal(false);

  @Input() set visible(value: boolean) {
    this._open.set(value);
  }
  @Input() user: User | null = null;
  @Input() saving = false;

  @Output() readonly visibleChange = new EventEmitter<boolean>();
  @Output() readonly save = new EventEmitter<{ id: number; roles: RoleName[] }>();

  private readonly t = inject(TranslateService);
  protected readonly schema = computed(() => createUserRolesSchema(this.t));

  protected get open(): boolean {
    return this._open();
  }
  protected set open(value: boolean) {
    this._open.set(value);
    this.visibleChange.emit(value);
  }

  protected readonly initial = computed(() => ({
    roles: (this.user?.roles ?? []).map((r) => r.name),
  }));

  protected header = computed(() =>
    this.user
      ? this.t.instant('users.rolesDialog.title', { username: this.user.username })
      : this.t.instant('users.columns.roles'),
  );

  protected onSubmit(payload: RolesPayload): void {
    if (!this.user) return;
    this.save.emit({ id: this.user.id, roles: payload.roles });
  }

  protected onHide(): void {
    this.visibleChange.emit(false);
  }

  protected close(): void {
    this.open = false;
  }
}
