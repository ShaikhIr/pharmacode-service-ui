import { Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { FieldOption } from '@shared/components/dynamic-form/models/field-config.model';
import { FormSchema } from '@shared/components/dynamic-form/models/form-schema.model';

export function updateMaterialFormSchema(
  t: TranslateService,
  plantOptions$: Observable<FieldOption[]>,
): FormSchema {
  return {
    sections: [
      {
        fields: [
          {
            name: 'materialCode',
            type: 'text',
            label: t.instant('materials.updateDialog.materialCode'),
            placeholder: t.instant('materials.updateDialog.materialCodePlaceholder'),
            required: true,
            minLength: 2,
            maxLength: 40,
            pattern: /^[A-Z0-9_-]+$/,
            helper: t.instant('materials.updateDialog.materialCodeHelper'),
            autofocus: true,
            width: 'half',
            validators: [
              Validators.required,
              Validators.minLength(2),
              Validators.maxLength(40),
              Validators.pattern(/^[A-Z0-9_-]+$/),
            ],
          },
          {
            name: 'materialGroup',
            type: 'text',
            label: t.instant('materials.updateDialog.materialGroup'),
            placeholder: t.instant('materials.updateDialog.materialGroupPlaceholder'),
            required: true,
            minLength: 2,
            maxLength: 50,
            width: 'half',
            validators: [
              Validators.required,
              Validators.minLength(2),
              Validators.maxLength(50),
            ],
          },
          {
            name: 'description',
            type: 'text',
            label: t.instant('materials.updateDialog.description'),
            placeholder: t.instant('materials.updateDialog.descriptionPlaceholder'),
            required: true,
            minLength: 2,
            maxLength: 255,
            validators: [
              Validators.required,
              Validators.minLength(2),
              Validators.maxLength(255),
            ],
          },
          {
            name: 'plantId',
            type: 'select',
            label: t.instant('materials.updateDialog.plant'),
            placeholder: t.instant('materials.updateDialog.plantPlaceholder'),
            required: true,
            optionsAsync: plantOptions$,
            showFilter: true,
            validators: [Validators.required],
          },
          {
            name: 'decommissioned',
            type: 'checkbox',
            label: 'Mark as Inactive',
            required: false,
          },
        ],
      },
    ],
    submitLabel: t.instant('materials.updateDialog.submit'),
    cancelLabel: t.instant('common.cancel'),
  };
}
