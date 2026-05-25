import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ButtonModule } from 'primeng/button';
import { startWith } from 'rxjs';
import { DynamicFieldComponent } from './dynamic-field.component';
import { FieldConfig } from './models/field-config.model';
import { FormSchema, FormSection } from './models/form-schema.model';
import { DynamicFormBuilder } from './services/form-builder.service';

@Component({
  selector: 'app-dynamic-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DynamicFieldComponent, ButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dynamic-form.component.html',
  styleUrls: ['./dynamic-form.component.scss'],
})
export class DynamicFormComponent implements OnInit {
  private readonly builder = inject(DynamicFormBuilder);
  private readonly destroy = inject(DestroyRef);

  @Input({ required: true }) schema!: FormSchema;
  @Input() initialValue: Record<string, unknown> = {};
  @Input() loading = false;
  @Input() disableSubmit = false;

  @Output() readonly formSubmit = new EventEmitter<Record<string, unknown>>();
  @Output() readonly formCancel = new EventEmitter<void>();
  @Output() readonly formReady = new EventEmitter<FormGroup>();
  @Output() readonly valueChange = new EventEmitter<Record<string, unknown>>();

  protected form!: FormGroup;
  private readonly formValue = signal<Record<string, unknown>>({});
  protected readonly visibleSections = computed(() =>
    this.schema.sections.filter((s) => !s.visibleIf || s.visibleIf(this.formValue())),
  );

  ngOnInit(): void {
    this.form = this.builder.build(this.schema, this.initialValue);
    this.formValue.set(this.form.getRawValue());
    this.form.valueChanges
      .pipe(startWith(this.form.getRawValue()), takeUntilDestroyed(this.destroy))
      .subscribe((v) => {
        this.formValue.set(v as Record<string, unknown>);
        this.valueChange.emit(v as Record<string, unknown>);
      });
    this.formReady.emit(this.form);
  }

  protected isFieldVisible(field: FieldConfig): boolean {
    if (field.hidden) return false;
    return field.visibleIf ? field.visibleIf(this.formValue()) : true;
  }

  protected widthClass(field: FieldConfig): string {
    switch (field.width) {
      case 'half':
        return 'col-12 md:col-6';
      case 'third':
        return 'col-12 md:col-4';
      case 'quarter':
        return 'col-12 md:col-3';
      default:
        return 'col-12';
    }
  }

  protected isSectionVisible(section: FormSection): boolean {
    return !section.visibleIf || section.visibleIf(this.formValue());
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.formSubmit.emit(this.form.getRawValue());
  }

  protected onCancel(): void {
    this.formCancel.emit();
  }
}
