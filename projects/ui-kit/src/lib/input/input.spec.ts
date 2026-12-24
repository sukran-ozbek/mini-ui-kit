import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UiInput } from './input';

@Component({
  imports: [ReactiveFormsModule, UiInput],
  template: `
    <form [formGroup]="form">
      <ui-input label="Email" type="email" formControlName="email" hint="We never share it." />
    </form>
  `,
})
class Host {
  readonly form = new FormGroup({
    email: new FormControl('ada@example.com', [Validators.required, Validators.email]),
  });
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const field: HTMLInputElement = fixture.nativeElement.querySelector('input');
  return { fixture, form: fixture.componentInstance.form, field };
}

describe('UiInput', () => {
  it('syncs the value both ways with a reactive form control', async () => {
    const { fixture, form, field } = await setup();
    expect(field.value).toBe('ada@example.com');

    field.value = 'grace@example.com';
    field.dispatchEvent(new Event('input'));
    expect(form.value.email).toBe('grace@example.com');

    form.controls.email.setValue('linus@example.com');
    await fixture.whenStable();
    expect(field.value).toBe('linus@example.com');
  });

  it('links the label and hint and marks a required control', async () => {
    const { fixture, field } = await setup();
    const label: HTMLLabelElement = fixture.nativeElement.querySelector('label');

    expect(label.htmlFor).toBe(field.id);
    expect(label.textContent).toContain('*');
    expect(field.required).toBe(true);
    expect(field.getAttribute('aria-describedby')).toBe(`${field.id}-hint`);
  });

  it('shows the validation message only after the field is touched', async () => {
    const { fixture, form, field } = await setup();

    form.controls.email.setValue('');
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.ui-input__error')).toBeNull();

    field.dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    const error: HTMLElement = fixture.nativeElement.querySelector('.ui-input__error');
    expect(error.textContent?.trim()).toBe('This field is required.');
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(field.getAttribute('aria-describedby')).toContain(error.id);
  });

  it('shows errors after markAllAsTouched and follows the disabled state', async () => {
    const { fixture, form, field } = await setup();

    form.controls.email.setValue('not-an-email');
    form.markAllAsTouched();
    fixture.changeDetectorRef.markForCheck();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.ui-input__error').textContent).toContain(
      'valid email',
    );

    form.disable();
    await fixture.whenStable();
    expect(field.disabled).toBe(true);
  });
});
