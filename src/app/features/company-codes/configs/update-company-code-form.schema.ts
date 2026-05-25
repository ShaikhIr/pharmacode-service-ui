import { Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { FormSchema } from '@shared/components/dynamic-form/models/form-schema.model';

export function updateCompanyCodeFormSchema(t: TranslateService): FormSchema {
  return {
    sections: [
      {
        fields: [
          {
            name: 'code',
            type: 'text',
            label: t.instant('companyCodes.updateDialog.code'),
            placeholder: t.instant('companyCodes.updateDialog.codePlaceholder'),
            required: true,
            minLength: 2,
            maxLength: 20,
            pattern: /^[A-Z0-9_-]+$/,
            helper: t.instant('companyCodes.updateDialog.codeHelper'),
            autofocus: true,
            validators: [
              Validators.required,
              Validators.minLength(2),
              Validators.maxLength(20),
              Validators.pattern(/^[A-Z0-9_-]+$/),
            ],
          },
          {
            name: 'name',
            type: 'text',
            label: t.instant('companyCodes.updateDialog.name'),
            placeholder: t.instant('companyCodes.updateDialog.namePlaceholder'),
            required: true,
            minLength: 2,
            maxLength: 100,
            validators: [
              Validators.required,
              Validators.minLength(2),
              Validators.maxLength(100),
            ],
          },
        ],
      },
    ],
    submitLabel: t.instant('companyCodes.updateDialog.submit'),
    cancelLabel: t.instant('common.cancel'),
  };
}
