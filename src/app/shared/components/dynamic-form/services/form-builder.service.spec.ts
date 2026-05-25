import { TestBed } from '@angular/core/testing';
import { Validators } from '@angular/forms';
import { DynamicFormBuilder } from './form-builder.service';
import { FormSchema } from '../models/form-schema.model';

describe('DynamicFormBuilder', () => {
  let builder: DynamicFormBuilder;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    builder = TestBed.inject(DynamicFormBuilder);
  });

  it('builds a FormGroup with the correct controls', () => {
    const schema: FormSchema = {
      sections: [
        {
          fields: [
            { name: 'firstName', type: 'text', label: 'First name', required: true },
            { name: 'age', type: 'number', label: 'Age', min: 0, max: 120 },
            { name: 'subscribe', type: 'checkbox', label: 'Subscribe' },
            { name: 'tags', type: 'multiselect', label: 'Tags', options: [] },
          ],
        },
      ],
    };

    const form = builder.build(schema);
    expect(Object.keys(form.controls)).toEqual(['firstName', 'age', 'subscribe', 'tags']);
    expect(form.get('subscribe')?.value).toBe(false);
    expect(form.get('tags')?.value).toEqual([]);
    expect(form.get('age')?.value).toBeNull();
  });

  it('applies required + email + length validators from field config', () => {
    const schema: FormSchema = {
      sections: [
        {
          fields: [
            { name: 'email', type: 'email', label: 'Email', required: true },
            { name: 'username', type: 'text', label: 'Username', minLength: 3, maxLength: 8 },
          ],
        },
      ],
    };

    const form = builder.build(schema);
    expect(form.get('email')?.valid).toBe(false);
    form.get('email')?.setValue('not-an-email');
    expect(form.get('email')?.errors?.['email']).toBeTruthy();
    form.get('email')?.setValue('a@b.co');
    expect(form.get('email')?.valid).toBe(true);

    form.get('username')?.setValue('ab');
    expect(form.get('username')?.errors?.['minlength']).toBeTruthy();
    form.get('username')?.setValue('abcdefghi');
    expect(form.get('username')?.errors?.['maxlength']).toBeTruthy();
  });

  it('seeds initial values over field defaultValue', () => {
    const schema: FormSchema = {
      sections: [
        {
          fields: [
            { name: 'name', type: 'text', label: 'Name', defaultValue: 'Default' },
          ],
        },
      ],
    };
    const form = builder.build(schema, { name: 'Override' });
    expect(form.get('name')?.value).toBe('Override');
  });

  it('honors disabled flag on field config', () => {
    const schema: FormSchema = {
      sections: [
        { fields: [{ name: 'frozen', type: 'text', label: 'Frozen', disabled: true }] },
      ],
    };
    const form = builder.build(schema);
    expect(form.get('frozen')?.disabled).toBe(true);
  });

  it('passes through custom validators', () => {
    const schema: FormSchema = {
      sections: [
        {
          fields: [
            {
              name: 'age',
              type: 'number',
              label: 'Age',
              validators: [Validators.min(18)],
            },
          ],
        },
      ],
    };
    const form = builder.build(schema);
    form.get('age')?.setValue(10);
    expect(form.get('age')?.errors?.['min']).toBeTruthy();
    form.get('age')?.setValue(21);
    expect(form.get('age')?.valid).toBe(true);
  });
});
