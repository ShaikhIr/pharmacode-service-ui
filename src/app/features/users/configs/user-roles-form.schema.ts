import { TranslateService } from '@ngx-translate/core';
import { RoleName } from '@core/models/role.model';
import { FormSchema } from '@shared/components/dynamic-form/models/form-schema.model';

export function createUserRolesSchema(t: TranslateService): FormSchema {
  return {
    sections: [
      {
        title: t.instant('users.rolesDialog.section'),
        description: t.instant('users.rolesDialog.description'),
        fields: [
          {
            name: 'roles',
            type: 'multiselect',
            label: t.instant('users.rolesDialog.rolesField'),
            required: true,
            showFilter: false,
            options: [
              { label: 'Administrator', value: RoleName.ADMIN },
              { label: 'Standard user', value: RoleName.USER },
            ],
          },
        ],
      },
    ],
    submitLabel: t.instant('users.rolesDialog.submit'),
    cancelLabel: t.instant('common.cancel'),
  };
}
