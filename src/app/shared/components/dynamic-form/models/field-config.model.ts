import { AsyncValidatorFn, ValidatorFn } from '@angular/forms';
import { Observable } from 'rxjs';

export type FieldType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'textarea'
  | 'select'
  | 'multiselect'
  | 'checkbox'
  | 'switch'
  | 'date'
  | 'radio';

export type FieldWidth = 'full' | 'half' | 'third' | 'quarter';

export interface FieldOption<V = unknown> {
  label: string;
  value: V;
  disabled?: boolean;
}

export interface FieldConfig<V = unknown> {
  name: string;
  label: string;
  type: FieldType;
  defaultValue?: V;
  placeholder?: string;
  helper?: string;
  width?: FieldWidth;
  required?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  hidden?: boolean;
  visibleIf?: (value: Record<string, unknown>) => boolean;

  // text-ish
  minLength?: number;
  maxLength?: number;
  pattern?: string | RegExp;
  rows?: number;

  // number
  min?: number;
  max?: number;
  step?: number;

  // select / multiselect / radio
  options?: FieldOption[];
  optionsAsync?: Observable<FieldOption[]>;
  showFilter?: boolean;

  // validators
  validators?: ValidatorFn[];
  asyncValidators?: AsyncValidatorFn[];

  // ux
  autofocus?: boolean;
  autocomplete?: string;
}
