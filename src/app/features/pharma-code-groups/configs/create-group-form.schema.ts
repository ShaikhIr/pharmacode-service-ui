import { Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { FormSchema } from '@shared/components/dynamic-form/models/form-schema.model';

export function createGroupFormSchema(t: TranslateService): FormSchema {
  return {
    sections: [{ fields: [
      { name: 'name', type: 'text', label: t.instant('pharmaGroups.form.name'), placeholder: 'PACK_INSERT', required: true, minLength: 2, maxLength: 50, width: 'half', autofocus: true, validators: [Validators.required, Validators.minLength(2), Validators.maxLength(50)] },
      { name: 'displayName', type: 'text', label: t.instant('pharmaGroups.form.displayName'), placeholder: 'Pack Insert', required: true, minLength: 2, maxLength: 100, width: 'half', validators: [Validators.required, Validators.minLength(2), Validators.maxLength(100)] },
    ] }],
    submitLabel: t.instant('pharmaGroups.form.submit'),
    cancelLabel: t.instant('common.cancel'),
  };
}
