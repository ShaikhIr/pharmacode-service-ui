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
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { PharmaCodeDigitOption, PharmaCodeGroup } from '@core/models/pharma-code.model';
import { ApiService } from '@core/http/api.service';
import { NotificationService } from '@core/services/notification.service';

@Component({
  selector: 'app-digit-options-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DialogModule,
    TableModule,
    ButtonModule,
    InputNumberModule,
    TranslateModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p-dialog
      [(visible)]="open"
      [modal]="true"
      [draggable]="false"
      [resizable]="false"
      [style]="{ width: '700px' }"
      [header]="header()"
      (onHide)="onHide()"
    >
      @if (open && _group()) {
        <!-- Existing digit options table -->
        <p-table [value]="options()" [tableStyle]="{ 'min-width': '100%' }">
          <ng-template pTemplate="header">
            <tr>
              <th>{{ 'pharmaGroups.digitOptions.digits' | translate }}</th>
              <th>{{ 'pharmaGroups.digitOptions.rangeStart' | translate }}</th>
              <th>{{ 'pharmaGroups.digitOptions.rangeEnd' | translate }}</th>
              <th>{{ 'pharmaGroups.digitOptions.nextPointer' | translate }}</th>
              <th style="width: 80px"></th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-opt>
            <tr>
              <td>{{ opt.digits }}-digit</td>
              <td>{{ opt.rangeStart }}</td>
              <td>{{ opt.rangeEnd }}</td>
              <td>{{ opt.nextPointer }}</td>
              <td>
                <button
                  pButton
                  type="button"
                  icon="pi pi-trash"
                  class="p-button-text p-button-danger p-button-sm"
                  (click)="deleteOption(opt)"
                  [disabled]="saving()"
                ></button>
              </td>
            </tr>
          </ng-template>
          <ng-template pTemplate="emptymessage">
            <tr>
              <td colspan="5" class="text-center p-3">
                {{ 'pharmaGroups.digitOptions.empty' | translate }}
              </td>
            </tr>
          </ng-template>
        </p-table>

        <!-- Add new digit option form -->
        <div class="mt-4 p-3 surface-ground border-round">
          <h4 class="mt-0 mb-3">{{ 'pharmaGroups.digitOptions.addTitle' | translate }}</h4>
          <form [formGroup]="addForm" (ngSubmit)="addOption()" class="flex gap-3 align-items-end flex-wrap">
            <div class="flex flex-column gap-1">
              <label>{{ 'pharmaGroups.digitOptions.digits' | translate }}</label>
              <p-inputNumber formControlName="digits" [min]="1" [max]="10" [showButtons]="true" [style]="{ width: '100px' }" />
            </div>
            <div class="flex flex-column gap-1">
              <label>{{ 'pharmaGroups.digitOptions.rangeStart' | translate }}</label>
              <p-inputNumber formControlName="rangeStart" [min]="1" [style]="{ width: '130px' }" />
            </div>
            <div class="flex flex-column gap-1">
              <label>{{ 'pharmaGroups.digitOptions.rangeEnd' | translate }}</label>
              <p-inputNumber formControlName="rangeEnd" [min]="1" [style]="{ width: '130px' }" />
            </div>
            <button
              pButton
              type="submit"
              icon="pi pi-plus"
              [label]="'pharmaGroups.digitOptions.add' | translate"
              [disabled]="addForm.invalid || saving()"
              [loading]="saving()"
            ></button>
          </form>
        </div>
      }
    </p-dialog>
  `,
})
export class DigitOptionsDialogComponent {
  private _open = signal(false);
  readonly _group = signal<PharmaCodeGroup | null>(null);
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  private readonly notify = inject(NotificationService);
  private readonly t = inject(TranslateService);

  @Input() set visible(v: boolean) {
    this._open.set(v);
  }
  @Input() set group(v: PharmaCodeGroup | null) {
    this._group.set(v);
  }

  @Output() readonly visibleChange = new EventEmitter<boolean>();
  @Output() readonly groupUpdated = new EventEmitter<PharmaCodeGroup>();

  protected readonly saving = signal(false);

  protected readonly addForm: FormGroup = this.fb.group({
    digits: [3, [Validators.required, Validators.min(1), Validators.max(10)]],
    rangeStart: [100, [Validators.required, Validators.min(1)]],
    rangeEnd: [999, [Validators.required, Validators.min(1)]],
  });

  protected get open(): boolean {
    return this._open();
  }
  protected set open(v: boolean) {
    this._open.set(v);
    this.visibleChange.emit(v);
  }

  protected readonly options = computed(() => this._group()?.digitOptions ?? []);

  protected readonly header = computed(() => {
    const g = this._group();
    return g ? this.t.instant('pharmaGroups.digitOptions.title', { name: g.displayName }) : '';
  });

  protected addOption(): void {
    const g = this._group();
    if (!g || this.addForm.invalid) return;
    this.saving.set(true);

    const body = this.addForm.getRawValue();
    this.api
      .post<PharmaCodeGroup, typeof body>(`/pharma-code-groups/${g.id}/digit-options`, body)
      .subscribe({
        next: (updated) => {
          this._group.set(updated);
          this.groupUpdated.emit(updated);
          this.saving.set(false);
          this.notify.success(this.t.instant('pharmaGroups.digitOptions.added'));
          this.addForm.reset({ digits: 3, rangeStart: 100, rangeEnd: 999 });
        },
        error: () => this.saving.set(false),
      });
  }

  protected deleteOption(opt: PharmaCodeDigitOption): void {
    const g = this._group();
    if (!g) return;
    this.saving.set(true);

    this.api
      .delete<PharmaCodeGroup>(`/pharma-code-groups/${g.id}/digit-options/${opt.id}`)
      .subscribe({
        next: (updated) => {
          this._group.set(updated);
          this.groupUpdated.emit(updated);
          this.saving.set(false);
          this.notify.success(this.t.instant('pharmaGroups.digitOptions.deleted'));
        },
        error: () => this.saving.set(false),
      });
  }

  protected onHide(): void {
    this.visibleChange.emit(false);
  }
}
