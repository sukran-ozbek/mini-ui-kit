import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { moduleMetadata } from '@storybook/angular-vite';
import preview from '../../../.storybook/preview';
import { UiButton } from '../button/button';
import { UiInput } from './input';

const meta = preview.meta({
  title: 'Components/Input',
  component: UiInput,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, UiButton] })],
  parameters: {
    docs: {
      description: {
        component:
          'A labelled text field that plugs into Reactive Forms and `ngModel` through ' +
          '`ControlValueAccessor`. Validation messages show once the field is touched, ' +
          'and the hint and error are linked with `aria-describedby` and `aria-invalid`.',
      },
    },
  },
  args: {
    label: 'Email',
    type: 'email',
    placeholder: 'you@example.com',
    hint: 'We only use it to send the receipt.',
  },
  argTypes: {
    type: {
      control: 'select',
      options: ['text', 'email', 'password', 'number', 'search', 'tel', 'url'],
    },
  },
  render: (args) => ({
    props: { ...args, control: new FormControl('') },
    template: `
      <div style="max-width: 360px">
        <ui-input [label]="label" [type]="type" [placeholder]="placeholder" [hint]="hint"
          [error]="error" [required]="required" [formControl]="control" />
      </div>
    `,
  }),
});

export const Default = meta.story();

export const Required = meta.story({
  render: (args) => ({
    props: { ...args, control: new FormControl('', Validators.required) },
    template: `
      <div style="max-width: 360px">
        <ui-input [label]="label" [type]="type" [hint]="hint" [formControl]="control" />
        <p style="font-size: 14px; color: #475467">Click in the field and leave it to see the message.</p>
      </div>
    `,
  }),
});

export const WithError = meta.story({
  name: 'Error',
  render: (args) => {
    const control = new FormControl('ada@', [Validators.required, Validators.email]);
    control.markAsTouched();
    return {
      props: { ...args, control },
      template: `
        <div style="max-width: 360px">
          <ui-input [label]="label" type="email" [hint]="hint" [formControl]="control" />
        </div>
      `,
    };
  },
});

export const ServerError = meta.story({
  args: { error: 'This email is already registered.' },
  parameters: {
    docs: {
      description: {
        story:
          'An `error` from outside the form, for example from the server, shows regardless of validators.',
      },
    },
  },
});

export const Disabled = meta.story({
  render: (args) => ({
    props: { ...args, control: new FormControl({ value: 'ada@example.com', disabled: true }) },
    template: `
      <div style="max-width: 360px">
        <ui-input [label]="label" type="email" [formControl]="control" />
      </div>
    `,
  }),
});

export const SignUpForm = meta.story({
  name: 'In a form',
  render: () => {
    const form = new FormGroup({
      name: new FormControl('', [Validators.required, Validators.minLength(2)]),
      email: new FormControl('', [Validators.required, Validators.email]),
      password: new FormControl('', [Validators.required, Validators.minLength(8)]),
    });
    return {
      props: {
        form,
        submitted: '',
        submit(this: { form: FormGroup; submitted: string }) {
          this.form.markAllAsTouched();
          this.submitted = this.form.valid ? JSON.stringify(this.form.value) : '';
        },
      },
      template: `
        <form [formGroup]="form" (ngSubmit)="submit()" novalidate
          style="display: grid; gap: 16px; max-width: 360px">
          <ui-input label="Name" formControlName="name" autocomplete="name" />
          <ui-input label="Email" type="email" formControlName="email" autocomplete="email" />
          <ui-input label="Password" type="password" formControlName="password"
            hint="At least 8 characters." autocomplete="new-password" />
          <button uiButton type="submit">Create account</button>
          @if (submitted) { <code>{{ submitted }}</code> }
        </form>
      `,
    };
  },
});
