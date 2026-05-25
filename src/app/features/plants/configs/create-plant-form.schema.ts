import { Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { FieldOption } from '@shared/components/dynamic-form/models/field-config.model';
import { FormSchema } from '@shared/components/dynamic-form/models/form-schema.model';

export function createPlantFormSchema(
  t: TranslateService,
  companyCodeOptions$: Observable<FieldOption[]>,
): FormSchema {
  return {
    sections: [
      {
        fields: [
          {
            name: 'code',
            type: 'text',
            label: t.instant('plants.createDialog.code'),
            placeholder: t.instant('plants.createDialog.codePlaceholder'),
            required: true,
            minLength: 2,
            maxLength: 20,
            pattern: /^[A-Z0-9_-]+$/,
            helper: t.instant('plants.createDialog.codeHelper'),
            autofocus: true,
            width: 'half',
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
            label: t.instant('plants.createDialog.name'),
            placeholder: t.instant('plants.createDialog.namePlaceholder'),
            required: true,
            minLength: 2,
            maxLength: 100,
            width: 'half',
            validators: [
              Validators.required,
              Validators.minLength(2),
              Validators.maxLength(100),
            ],
          },
          {
            name: 'companyCodeId',
            type: 'select',
            label: t.instant('plants.createDialog.companyCode'),
            placeholder: t.instant('plants.createDialog.companyCodePlaceholder'),
            required: false,
            optionsAsync: companyCodeOptions$,
            showFilter: true,
          },
        ],
      },
    ],
    submitLabel: t.instant('plants.createDialog.submit'),
    cancelLabel: t.instant('common.cancel'),
  };
}
