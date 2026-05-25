import { Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { FormSchema } from '@shared/components/dynamic-form/models/form-schema.model';

export function createUserFormSchema(t: TranslateService): FormSchema {
  return {
    sections: [
      {
        title: t.instant('users.createDialog.personalInfo'),
        fields: [
          {
            name: 'firstName',
            type: 'text',
            label: t.instant('users.createDialog.firstName'),
            placeholder: t.instant('users.createDialog.firstNamePlaceholder'),
            required: true,
            maxLength: 80,
            width: 'half',
            autofocus: true,
            validators: [Validators.required, Validators.maxLength(80)],
          },
          {
            name: 'lastName',
            type: 'text',
            label: t.instant('users.createDialog.lastName'),
            placeholder: t.instant('users.createDialog.lastNamePlaceholder'),
            required: true,
            maxLength: 80,
            width: 'half',
            validators: [Validators.required, Validators.maxLength(80)],
          },
        ],
      },
      {
        title: t.instant('users.createDialog.accountInfo'),
        fields: [
          {
            name: 'username',
            type: 'text',
            label: t.instant('users.createDialog.username'),
            placeholder: t.instant('users.createDialog.usernamePlaceholder'),
            required: true,
            minLength: 3,
            maxLength: 64,
            pattern: /^[a-zA-Z0-9._-]+$/,
            helper: t.instant('users.createDialog.usernameHelper'),
            validators: [
              Validators.required,
              Validators.minLength(3),
              Validators.maxLength(64),
              Validators.pattern(/^[a-zA-Z0-9._-]+$/),
            ],
          },
          {
            name: 'email',
            type: 'email',
            label: t.instant('users.createDialog.email'),
            placeholder: t.instant('users.createDialog.emailPlaceholder'),
            required: true,
            maxLength: 120,
            validators: [Validators.required, Validators.email, Validators.maxLength(120)],
          },
          {
            name: 'password',
            type: 'password',
            label: t.instant('users.createDialog.password'),
            placeholder: t.instant('users.createDialog.passwordPlaceholder'),
            required: true,
            minLength: 8,
            maxLength: 100,
            pattern: /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).+$/,
            helper: t.instant('users.createDialog.passwordHelper'),
            validators: [
              Validators.required,
              Validators.minLength(8),
              Validators.maxLength(100),
              Validators.pattern(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).+$/),
            ],
          },
        ],
      },
    ],
    submitLabel: t.instant('users.createDialog.submit'),
    cancelLabel: t.instant('common.cancel'),
  };
}
