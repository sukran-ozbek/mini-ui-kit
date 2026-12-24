import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DoCheck,
  inject,
  input,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NgControl, ValidationErrors, Validators } from '@angular/forms';

export type InputType = 'text' | 'email' | 'password' | 'number' | 'search' | 'tel' | 'url';

/** Default messages for the built-in Angular validators. Override them with `errorMessages`. */
export const DEFAULT_ERROR_MESSAGES: Readonly<Record<string, (error: any) => string>> = {
  required: () => 'This field is required.',
  email: () => 'Enter a valid email address.',
  minlength: (e) => `Enter at least ${e.requiredLength} characters.`,
  maxlength: (e) => `Enter no more than ${e.requiredLength} characters.`,
  min: (e) => `Enter a value of ${e.min} or more.`,
  max: (e) => `Enter a value of ${e.max} or less.`,
  pattern: () => 'The value has the wrong format.',
};

let nextId = 0;

/**
 * A labelled text field that works with Reactive Forms (and `ngModel`) through
 * `ControlValueAccessor`. Validation messages appear once the field is touched, and the
 * label, hint and error are wired to the input with `for`, `aria-describedby` and
 * `aria-invalid`.
 *
 * ```html
 * <ui-input label="Email" type="email" formControlName="email" hint="We never share it." />
 * ```
 */
@Component({
  selector: 'ui-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './input.html',
  styleUrl: './input.scss',
  host: { class: 'ui-input' },
})
export class UiInput implements ControlValueAccessor, DoCheck {
  /** Visible label. Required, because a placeholder is not a label. */
  readonly label = input.required<string>();
  readonly type = input<InputType>('text');
  readonly placeholder = input('');
  /** Help text shown under the field. */
  readonly hint = input<string>();
  /** An error to show regardless of validators, for example one returned by the server. */
  readonly error = input<string>();
  /** Messages per validator key, merged over `DEFAULT_ERROR_MESSAGES`. */
  readonly errorMessages = input<Record<string, string | ((error: any) => string)>>({});
  /** Marks the field as required. Detected from `Validators.required` when a form control is used. */
  readonly required = input(false, { transform: booleanAttribute });
  readonly autocomplete = input<string>();
  /** The id of the native input. Generated when not set. */
  readonly inputId = input(`ui-input-${nextId++}`);

  protected readonly value = signal('');
  protected readonly isDisabled = signal(false);
  private readonly touched = signal(false);
  private readonly controlErrors = signal<ValidationErrors | null>(null);
  private readonly controlRequired = signal(false);

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  /**
   * The control this field belongs to, if any. Injected instead of providing
   * NG_VALUE_ACCESSOR, so the field can read the control's errors and touched state.
   */
  private readonly ngControl = inject(NgControl, { self: true, optional: true });

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }
  }

  protected readonly hintId = computed(() => `${this.inputId()}-hint`);
  protected readonly errorId = computed(() => `${this.inputId()}-error`);
  protected readonly isRequired = computed(() => this.required() || this.controlRequired());

  /** The message on screen: a manual error first, then the first failing validator. */
  protected readonly errorText = computed(() => {
    const manual = this.error();
    if (manual) return manual;
    const errors = this.controlErrors();
    if (!errors || !this.touched()) return null;
    const [key, details] = Object.entries(errors)[0];
    const message = this.errorMessages()[key] ?? DEFAULT_ERROR_MESSAGES[key];
    if (typeof message === 'function') return message(details);
    return message ?? 'The value is not valid.';
  });

  protected readonly describedBy = computed(() => {
    const ids = [this.hint() ? this.hintId() : null, this.errorText() ? this.errorId() : null];
    return ids.filter(Boolean).join(' ') || null;
  });

  /**
   * Form state (touched, errors) does not live in signals, so copy it on each check of the
   * parent. That covers `markAllAsTouched()` on submit and validators changing at run time.
   */
  ngDoCheck(): void {
    const control = this.ngControl?.control;
    if (!control) return;
    this.touched.set(control.touched);
    this.controlErrors.set(control.errors);
    this.controlRequired.set(control.hasValidator(Validators.required));
  }

  writeValue(value: unknown): void {
    this.value.set(value == null ? '' : String(value));
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.isDisabled.set(disabled);
  }

  protected handleInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.value.set(value);
    this.onChange(value);
  }

  protected handleBlur(): void {
    this.onTouched();
    this.ngDoCheck();
  }
}
