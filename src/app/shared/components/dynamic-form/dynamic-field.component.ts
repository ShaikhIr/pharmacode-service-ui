import { ChangeDetectionStrategy, Component, Input, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { InputNumberModule } from 'primeng/inputnumber';
import { PasswordModule } from 'primeng/password';
import { CheckboxModule } from 'primeng/checkbox';
import { InputSwitchModule } from 'primeng/inputswitch';
import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';
import { MultiSelectModule } from 'primeng/multiselect';
import { RadioButtonModule } from 'primeng/radiobutton';
import { Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef } from '@angular/core';
import { FieldConfig, FieldOption } from './models/field-config.model';

@Component({
  selector: 'app-dynamic-field',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputTextModule,
    InputTextareaModule,
    InputNumberModule,
    PasswordModule,
    CheckboxModule,
    InputSwitchModule,
    CalendarModule,
    DropdownModule,
    MultiSelectModule,
    RadioButtonModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dynamic-field.component.html',
  styleUrls: ['./dynamic-field.component.scss'],
})
export class DynamicFieldComponent {
  private readonly destroy = inject(DestroyRef);

  @Input({ required: true }) field!: FieldConfig;
  @Input({ required: true }) form!: FormGroup;

  protected readonly resolvedOptions = signal<FieldOption[]>([]);

  protected readonly control = computed(() => this.form.get(this.field.name));

  ngOnInit(): void {
    if (this.field.options) this.resolvedOptions.set(this.field.options);
    else if (this.field.optionsAsync) this.subscribeAsyncOptions(this.field.optionsAsync);
  }

  protected get errors(): string[] {
    const c = this.control();
    if (!c || !c.touched || !c.errors) return [];
    return this.formatErrors(c.errors);
  }

  protected isInvalid(): boolean {
    const c = this.control();
    return !!c && c.touched && c.invalid;
  }

  private subscribeAsyncOptions(stream: Observable<FieldOption[]>): void {
    stream.pipe(takeUntilDestroyed(this.destroy)).subscribe((opts) => this.resolvedOptions.set(opts));
  }

  private formatErrors(errors: Record<string, unknown>): string[] {
    const messages: string[] = [];
    if (errors['required']) messages.push(`${this.field.label} is required`);
    if (errors['email']) messages.push('Must be a valid email address');
    if (errors['minlength']) {
      const e = errors['minlength'] as { requiredLength: number };
      messages.push(`At least ${e.requiredLength} characters`);
    }
    if (errors['maxlength']) {
      const e = errors['maxlength'] as { requiredLength: number };
      messages.push(`At most ${e.requiredLength} characters`);
    }
    if (errors['min']) messages.push(`Minimum ${(errors['min'] as { min: number }).min}`);
    if (errors['max']) messages.push(`Maximum ${(errors['max'] as { max: number }).max}`);
    if (errors['pattern']) messages.push('Invalid format');
    if (errors['mismatch']) messages.push('Values do not match');
    if (errors['reserved']) messages.push('That value is reserved');
    if (errors['range']) {
      const e = errors['range'] as { min: number; max: number };
      messages.push(`Must be between ${e.min} and ${e.max}`);
    }
    if (!messages.length) messages.push('Invalid value');
    return messages;
  }
}
