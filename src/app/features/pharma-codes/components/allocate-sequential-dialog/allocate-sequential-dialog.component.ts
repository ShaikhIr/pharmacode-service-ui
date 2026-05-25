import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ButtonModule } from 'primeng/button';
import { RadioButtonModule } from 'primeng/radiobutton';
import { CheckboxModule } from 'primeng/checkbox';
import { MessageModule } from 'primeng/message';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ApiService } from '@core/http/api.service';
import { Material } from '@core/models/material.model';
import { PharmaCodeGroup } from '@core/models/pharma-code.model';
import { AllocateCustomRequest, AllocateFromAvailableRequest, AllocateSequentialRequest } from '../../services/pharma-codes.service';

interface DropdownOption {
  label: string;
  value: number;
}

type AllocationMode = 'SEQUENTIAL' | 'CUSTOM' | 'UNALLOCATE';

@Component({
  selector: 'app-allocate-pharma-code-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DialogModule,
    DropdownModule,
    InputTextModule,
    InputNumberModule,
    InputTextareaModule,
    ButtonModule,
    RadioButtonModule,
    CheckboxModule,
    MessageModule,
    ConfirmDialogModule,
    TranslateModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [],
  template: `
    <p-confirmDialog key="blockConfirm" [style]="{ width: '420px' }" />
    <p-dialog
      [(visible)]="open"
      [modal]="true"
      [closable]="!saving"
      [closeOnEscape]="!saving"
      [draggable]="false"
      [resizable]="false"
      [style]="{ width: '620px' }"
      [header]="'pharmaCodes.allocateDialog.title' | translate"
      (onHide)="onHide()"
      (onShow)="onShow()"
    >
      @if (open) {
        <!-- Success message after block -->
        @if (lastBlockedCode()) {
          <p-message severity="success" [text]="'pharmaCodes.allocateDialog.blockedSuccess' | translate:{ code: lastBlockedCode() }" styleClass="mb-3 w-full" />
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="flex flex-column gap-4">

          <!-- Allocation Type -->
          <div class="flex flex-column gap-2">
            <label class="font-semibold">{{ 'pharmaCodes.allocateDialog.allocationType' | translate }} *</label>
            <div class="flex gap-3">
              <p-radioButton name="allocationType" formControlName="allocationType" value="SEQUENTIAL" inputId="typeSeq" label="Sequential" />
              <p-radioButton name="allocationType" formControlName="allocationType" value="CUSTOM" inputId="typeCustom" label="Custom" />
              <p-radioButton name="allocationType" formControlName="allocationType" value="UNALLOCATE" inputId="typeUnallocate" label="Unallocated" />
            </div>
          </div>

          <!-- Material Code -->
          <div class="flex flex-column gap-2">
            <label class="font-semibold">{{ 'pharmaCodes.allocateDialog.material' | translate }} *</label>
            <p-dropdown
              formControlName="materialId"
              [options]="materialOptions()"
              [placeholder]="'pharmaCodes.allocateDialog.materialPlaceholder' | translate"
              [filter]="true"
              filterBy="label"
              [showClear]="true"
              optionLabel="label"
              optionValue="value"
              [style]="{ width: '100%' }"
            />
            @if (form.get('materialId')?.touched && form.get('materialId')?.hasError('required')) {
              <small class="p-error">{{ 'pharmaCodes.allocateDialog.materialRequired' | translate }}</small>
            }
          </div>

          <!-- Pharma Code Group -->
          <div class="flex flex-column gap-2">
            <label class="font-semibold">{{ 'pharmaCodes.allocateDialog.group' | translate }} *</label>
            <p-dropdown
              formControlName="groupId"
              [options]="groupOptions()"
              [placeholder]="'pharmaCodes.allocateDialog.groupPlaceholder' | translate"
              optionLabel="label"
              optionValue="value"
              [style]="{ width: '100%' }"
              (onChange)="onGroupChange($event.value)"
            />
          </div>

          <!-- Digit Option -->
          <div class="flex flex-column gap-2">
            <label class="font-semibold">{{ 'pharmaCodes.allocateDialog.digitOption' | translate }} *</label>
            <p-dropdown
              formControlName="digitOptionId"
              [options]="digitOptionOptions()"
              [placeholder]="'pharmaCodes.allocateDialog.digitOptionPlaceholder' | translate"
              optionLabel="label"
              optionValue="value"
              [style]="{ width: '100%' }"
              [disabled]="digitOptionOptions().length === 0"
              (onChange)="onDigitOptionChange($event.value)"
            />
            @if (digitOptionOptions().length === 0 && form.get('groupId')?.value) {
              <small class="text-color-secondary">{{ 'pharmaCodes.allocateDialog.noDigitOptions' | translate }}</small>
            }
          </div>

          <!-- Sequential: show next sequence (read-only) -->
          @if (form.get('allocationType')?.value === 'SEQUENTIAL' && nextSequenceValue()) {
            <div class="flex flex-column gap-2">
              <label class="font-semibold">{{ 'pharmaCodes.allocateDialog.nextSequence' | translate }}</label>
              <input pInputText [value]="nextSequenceValue()!.toString()" [disabled]="true" class="font-bold text-xl" />
              <small class="text-color-secondary">{{ 'pharmaCodes.allocateDialog.nextSequenceHint' | translate }}</small>
            </div>
          }

          <!-- Custom: manual pharma code input -->
          @if (form.get('allocationType')?.value === 'CUSTOM') {
            <div class="flex flex-column gap-2">
              <label class="font-semibold">{{ 'pharmaCodes.allocateDialog.pharmaCode' | translate }} *</label>
              <p-inputNumber formControlName="customPharmaCode" [min]="1" [useGrouping]="false"
                [placeholder]="'pharmaCodes.allocateDialog.pharmaCodePlaceholder' | translate"
                [style]="{ width: '100%' }"
                (onInput)="onCustomPharmaCodeChange($event.value)" />
              @if (form.get('customPharmaCode')?.touched && form.get('customPharmaCode')?.hasError('required')) {
                <small class="p-error">{{ 'pharmaCodes.allocateDialog.pharmaCodeRequired' | translate }}</small>
              }
            </div>
          }

          <!-- Unallocated: dropdown of available codes -->
          @if (form.get('allocationType')?.value === 'UNALLOCATE') {
            <div class="flex flex-column gap-2">
              <label class="font-semibold">Available Pharma Code *</label>
              <p-dropdown formControlName="customPharmaCode" [options]="availableCodes()" optionLabel="label" optionValue="value" [filter]="true" [placeholder]="'Select available code'" [style]="{ width: '100%' }" (onChange)="onCustomPharmaCodeChange($event.value)" />
              @if (form.get('customPharmaCode')?.touched && form.get('customPharmaCode')?.hasError('required')) {
                <small class="p-error">{{ 'pharmaCodes.allocateDialog.pharmaCodeRequired' | translate }}</small>
              }
            </div>
          }

          <!-- Barcode Preview -->
          @if (barcodeImage()) {
            <div class="flex flex-column gap-2 align-items-center">
              <label class="font-semibold">Barcode Preview</label>
              <img [src]="barcodeImage()" alt="Pharmacode barcode" style="max-width: 100%; height: auto; border: 1px solid var(--surface-border, #e5e7eb); border-radius: 4px; padding: 8px;" />
            </div>
          }

          <!-- Block immediately -->
          <div class="flex align-items-center gap-2">
            <p-checkbox formControlName="block" [binary]="true" inputId="blockCheck" label="Block immediately" />
          </div>

          <!-- Remarks -->
          <div class="flex flex-column gap-2">
            <label>{{ 'pharmaCodes.allocateDialog.remarks' | translate }}</label>
            <textarea pInputTextarea formControlName="remarks" rows="2" [maxlength]="500"
              [placeholder]="'pharmaCodes.allocateDialog.remarksPlaceholder' | translate"></textarea>
          </div>

          <!-- Actions -->
          <div class="flex justify-content-end gap-2 pt-2">
            <button pButton type="button" class="p-button-text" [label]="'common.cancel' | translate" (click)="close()"></button>
            <button pButton type="submit" [label]="submitLabel()" [disabled]="!isFormValid() || saving" [loading]="saving"></button>
          </div>
        </form>
      }
    </p-dialog>
  `,
})
export class AllocateSequentialDialogComponent implements OnInit {
  private _open = signal(false);
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  private readonly t = inject(TranslateService);
  private readonly confirmationService = inject(ConfirmationService);

  @Input() set visible(v: boolean) { this._open.set(v); }
  @Input() saving = false;
  @Output() readonly visibleChange = new EventEmitter<boolean>();
  @Output() readonly saveSequential = new EventEmitter<AllocateSequentialRequest>();
  @Output() readonly saveCustom = new EventEmitter<AllocateCustomRequest>();
  @Output() readonly saveFromAvailable = new EventEmitter<AllocateFromAvailableRequest>();

  protected readonly materialOptions = signal<DropdownOption[]>([]);
  protected readonly groupOptions = signal<DropdownOption[]>([]);
  protected readonly digitOptionOptions = signal<DropdownOption[]>([]);
  protected readonly nextSequenceValue = signal<number | null>(null);
  protected readonly lastBlockedCode = signal<number | null>(null);
  protected readonly barcodeImage = signal<string | null>(null);
  protected readonly availableCodes = signal<DropdownOption[]>([]);

  protected readonly allocationTypeOptions = [
    { label: 'Sequential', value: 'SEQUENTIAL' },
    { label: 'Custom', value: 'CUSTOM' },
    { label: 'Unallocated', value: 'UNALLOCATE' },
  ];

  private groups: PharmaCodeGroup[] = [];

  protected form!: FormGroup;

  protected get open(): boolean { return this._open(); }
  protected set open(v: boolean) { this._open.set(v); this.visibleChange.emit(v); }

  ngOnInit(): void {
    this.form = this.fb.group({
      allocationType: ['SEQUENTIAL', Validators.required],
      materialId: [null, Validators.required],
      groupId: [null, Validators.required],
      digitOptionId: [null, Validators.required],
      customPharmaCode: [null],
      block: [false],
      remarks: [''],
    });

    // Reset form fields when allocation type changes
    this.form.get('allocationType')?.valueChanges.subscribe((type) => {
      this.form.patchValue({
        materialId: null,
        groupId: null,
        digitOptionId: null,
        customPharmaCode: null,
        block: false,
        remarks: '',
      }, { emitEvent: false });
      this.digitOptionOptions.set([]);
      this.nextSequenceValue.set(null);
      this.lastBlockedCode.set(null);
      this.barcodeImage.set(null);
      this.availableCodes.set([]);
    });
  }

  protected submitLabel(): string {
    const block = this.form.get('block')?.value;
    return block
      ? this.t.instant('pharmaCodes.allocateDialog.blockAndContinue')
      : this.t.instant('pharmaCodes.allocateDialog.submit');
  }

  protected onShow(): void {
    this.form.reset({ allocationType: 'SEQUENTIAL', materialId: null, groupId: null, digitOptionId: null, customPharmaCode: null, block: false, remarks: '' });
    this.digitOptionOptions.set([]);
    this.nextSequenceValue.set(null);
    this.lastBlockedCode.set(null);
    this.barcodeImage.set(null);
    this.loadMaterials();
    this.loadGroups();
  }

  protected onGroupChange(groupId: number): void {
    this.form.get('digitOptionId')?.reset(null);
    this.nextSequenceValue.set(null);
    this.lastBlockedCode.set(null);
    this.barcodeImage.set(null);
    const group = this.groups.find((g) => g.id === groupId);
    if (!group) {
      this.digitOptionOptions.set([]);
      return;
    }
    this.digitOptionOptions.set(
      group.digitOptions.map((d) => ({
        label: `${d.digits}-digit (${d.rangeStart}–${d.rangeEnd})`,
        value: d.id,
      })),
    );
  }

  protected onDigitOptionChange(digitOptionId: number): void {
    this.lastBlockedCode.set(null);
    this.barcodeImage.set(null);
    for (const group of this.groups) {
      const opt = group.digitOptions.find((d) => d.id === digitOptionId);
      if (opt) {
        this.nextSequenceValue.set(opt.nextPointer);
        this.loadBarcode(opt.nextPointer);
        break;
      }
    }
    if (!this.nextSequenceValue()) {
      this.nextSequenceValue.set(null);
    }
    // Load available codes when in UNALLOCATE mode
    if (this.form.get('allocationType')?.value === 'UNALLOCATE') {
      this.loadAvailableCodes(digitOptionId);
    }
  }

  protected isFormValid(): boolean {
    const v = this.form.getRawValue();
    if (!v.groupId || !v.digitOptionId) return false;
    // When blocking in sequential mode, material is not required
    if (v.allocationType === 'SEQUENTIAL' && v.block) return true;
    if (!v.materialId) return false;
    if (v.allocationType === 'CUSTOM' && !v.customPharmaCode) return false;
    if (v.allocationType === 'UNALLOCATE' && !v.customPharmaCode) return false;
    return true;
  }

  protected onSubmit(): void {
    if (!this.isFormValid()) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();

    if (v.block) {
      this.confirmationService.confirm({
        key: 'blockConfirm',
        header: this.t.instant('pharmaCodes.allocateDialog.blockConfirmTitle'),
        message: this.t.instant('pharmaCodes.allocateDialog.blockConfirmMessage'),
        icon: 'pi pi-exclamation-triangle',
        acceptLabel: this.t.instant('pharmaCodes.allocateDialog.blockConfirmYes'),
        rejectLabel: this.t.instant('common.cancel'),
        acceptButtonStyleClass: 'p-button-danger',
        accept: () => this.executeSubmit(v),
      });
    } else {
      this.executeSubmit(v);
    }
  }

  private executeSubmit(v: ReturnType<FormGroup['getRawValue']>): void {
    const isBlock = v.block;

    if (v.allocationType === 'SEQUENTIAL') {
      const materialCode = v.materialId ? this.getMaterialCode(v.materialId) : '';
      const productName = v.materialId ? this.getMaterialLabel(v.materialId) : '';
      this.saveSequential.emit({
        digitOptionId: v.digitOptionId,
        materialId: v.materialId || null,
        productName: productName || (isBlock ? 'BLOCKED' : ''),
        sapMaterialCode: materialCode || (isBlock ? '' : ''),
        block: isBlock,
        remarks: v.remarks || null,
      });

      if (isBlock) {
        this.lastBlockedCode.set(this.nextSequenceValue());
        this.form.get('remarks')?.reset('');
        this.form.get('block')?.reset(false);
        // Reload groups to get updated nextPointer after block
        setTimeout(() => {
          this.loadGroups().then(() => {
            const currentDigitOptionId = this.form.get('digitOptionId')?.value;
            if (currentDigitOptionId) {
              this.onDigitOptionChange(currentDigitOptionId);
            }
          });
        }, 800);
      }
    } else if (v.allocationType === 'CUSTOM') {
      const materialCode = this.getMaterialCode(v.materialId);
      const productName = this.getMaterialLabel(v.materialId);
      this.saveCustom.emit({
        digitOptionId: v.digitOptionId,
        pharmaCode: v.customPharmaCode,
        materialId: isBlock ? null : v.materialId,
        productName: isBlock ? 'BLOCKED' : productName,
        sapMaterialCode: isBlock ? '' : materialCode,
        block: isBlock,
        remarks: v.remarks || null,
      });

      if (isBlock) {
        this.lastBlockedCode.set(v.customPharmaCode);
        this.form.get('customPharmaCode')?.reset(null);
        this.form.get('remarks')?.reset('');
        this.form.get('block')?.reset(false);
        this.barcodeImage.set(null);
      }
    } else if (v.allocationType === 'UNALLOCATE') {
      const materialCode = this.getMaterialCode(v.materialId);
      const productName = this.getMaterialLabel(v.materialId);
      this.saveFromAvailable.emit({
        digitOptionId: v.digitOptionId,
        pharmaCode: v.customPharmaCode,
        materialId: isBlock ? null : v.materialId,
        productName: isBlock ? 'BLOCKED' : productName,
        sapMaterialCode: isBlock ? '' : materialCode,
        block: isBlock,
        remarks: v.remarks || null,
      });

      if (isBlock) {
        this.lastBlockedCode.set(v.customPharmaCode);
        this.form.get('customPharmaCode')?.reset(null);
        this.form.get('remarks')?.reset('');
        this.form.get('block')?.reset(false);
        this.barcodeImage.set(null);
      }
    }
  }

  protected onHide(): void { this.visibleChange.emit(false); }
  protected close(): void { this.open = false; }

  private loadMaterials(): void {
    this.api.get<Material[]>('/materials/unallocated')
      .subscribe((materials) => {
        this.materialOptions.set(
          materials.map((m) => ({ label: `${m.materialCode} — ${m.description}`, value: m.id })),
        );
      });
  }

  private loadGroups(): Promise<void> {
    return new Promise((resolve) => {
      this.api.get<PharmaCodeGroup[]>('/pharma-code-groups/list')
        .subscribe((groups) => {
          this.groups = groups;
          this.groupOptions.set(groups.map((g) => ({ label: g.displayName, value: g.id })));
          // Refresh digit options for currently selected group
          const currentGroupId = this.form.get('groupId')?.value;
          if (currentGroupId) {
            const group = groups.find((g) => g.id === currentGroupId);
            if (group) {
              this.digitOptionOptions.set(
                group.digitOptions.map((d) => ({
                  label: `${d.digits}-digit (${d.rangeStart}–${d.rangeEnd})`,
                  value: d.id,
                })),
              );
            }
          }
          resolve();
        });
    });
  }

  private getMaterialLabel(materialId: number): string {
    const opt = this.materialOptions().find((o) => o.value === materialId);
    return opt?.label ?? '';
  }

  private getMaterialCode(materialId: number): string {
    const opt = this.materialOptions().find((o) => o.value === materialId);
    return opt?.label?.split(' — ')[0] ?? '';
  }

  private loadBarcode(code: number): void {
    if (code < 3 || code > 131070) {
      this.barcodeImage.set(null);
      return;
    }
    this.api.post<{ code: number; pattern: string; base64Image: string }, { code: number }>(
      '/api/pharmacode', { code }
    ).subscribe({
      next: (res) => this.barcodeImage.set(res.base64Image),
      error: () => this.barcodeImage.set(null),
    });
  }

  private loadAvailableCodes(digitOptionId: number): void {
    this.api.get<number[]>('/pharma-codes/available', { params: { digitOptionId } })
      .subscribe({
        next: (codes) => {
          this.availableCodes.set(
            codes.map((code) => ({ label: code.toString(), value: code })),
          );
        },
        error: () => this.availableCodes.set([]),
      });
  }

  protected onCustomPharmaCodeChange(value: number | string | null): void {
    const numValue = typeof value === 'string' ? parseInt(value, 10) : value;
    if (numValue && numValue >= 3 && numValue <= 131070) {
      this.loadBarcode(numValue);
    } else {
      this.barcodeImage.set(null);
    }
  }
}
