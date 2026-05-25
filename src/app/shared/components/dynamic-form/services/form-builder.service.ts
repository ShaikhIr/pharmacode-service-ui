import { Injectable, inject } from '@angular/core';
import { FormBuilder, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { FieldConfig } from '../models/field-config.model';
import { FormSchema } from '../models/form-schema.model';

@Injectable({ providedIn: 'root' })
export class DynamicFormBuilder {
  private readonly fb = inject(FormBuilder);

  build(schema: FormSchema, initial: Record<string, unknown> = {}): FormGroup {
    const group: Record<string, unknown> = {};
    for (const section of schema.sections) {
      for (const field of section.fields) {
        const value = initial[field.name] ?? field.defaultValue ?? this.empty(field);
        group[field.name] = [
          { value, disabled: !!field.disabled },
          this.synchronousValidators(field),
          field.asyncValidators ?? [],
        ];
      }
    }
    return this.fb.group(group);
  }

  private empty(field: FieldConfig): unknown {
    switch (field.type) {
      case 'checkbox':
      case 'switch':
        return false;
      case 'multiselect':
        return [];
      case 'number':
        return null;
      default:
        return '';
    }
  }

  private synchronousValidators(field: FieldConfig): ValidatorFn[] {
    const validators: ValidatorFn[] = [...(field.validators ?? [])];
    if (field.required) validators.push(Validators.required);
    if (field.minLength !== undefined) validators.push(Validators.minLength(field.minLength));
    if (field.maxLength !== undefined) validators.push(Validators.maxLength(field.maxLength));
    if (field.min !== undefined) validators.push(Validators.min(field.min));
    if (field.max !== undefined) validators.push(Validators.max(field.max));
    if (field.pattern !== undefined) validators.push(Validators.pattern(field.pattern));
    if (field.type === 'email') validators.push(Validators.email);
    return validators;
  }
}
