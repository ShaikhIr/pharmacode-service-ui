import { AbstractControl, ValidatorFn, Validators } from '@angular/forms';

/** Both fields must match (e.g. password + confirm). Apply on the parent FormGroup. */
export function matchFields(a: string, b: string, errorKey = 'mismatch'): ValidatorFn {
  return (control) => {
    const left = control.get(a)?.value;
    const right = control.get(b)?.value;
    return left === right ? null : { [errorKey]: true };
  };
}

/** Reject values from a list (case-insensitive). */
export function notIn(values: string[], errorKey = 'reserved'): ValidatorFn {
  const set = new Set(values.map((v) => v.toLowerCase()));
  return (control) => {
    const v = (control.value as string | null)?.toLowerCase();
    return v && set.has(v) ? { [errorKey]: true } : null;
  };
}

/** Trims whitespace and rejects empty after trim. */
export function trimmedRequired(): ValidatorFn {
  return (control) => {
    const v = control.value;
    if (typeof v !== 'string') return Validators.required(control);
    return v.trim().length === 0 ? { required: true } : null;
  };
}

/** Numeric range. Use `min` / `max` from Validators if you don't need both. */
export function range(min: number, max: number, errorKey = 'range'): ValidatorFn {
  return (control: AbstractControl) => {
    const n = Number(control.value);
    return Number.isFinite(n) && n >= min && n <= max ? null : { [errorKey]: { min, max } };
  };
}
