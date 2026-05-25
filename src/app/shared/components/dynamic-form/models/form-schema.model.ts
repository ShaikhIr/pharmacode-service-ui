import { FieldConfig } from './field-config.model';

export interface FormSection {
  title?: string;
  description?: string;
  fields: FieldConfig[];
  /** Optional condition — section is rendered only when truthy. */
  visibleIf?: (value: Record<string, unknown>) => boolean;
}

export interface FormSchema {
  sections: FormSection[];
  submitLabel?: string;
  cancelLabel?: string;
  showCancel?: boolean;
}
