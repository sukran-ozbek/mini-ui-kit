import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
} from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

/**
 * A styled native `<button>`. It is an attribute component, so the element stays a real
 * button: keyboard, form submit and `(click)` work as usual.
 *
 * ```html
 * <button uiButton variant="primary" [loading]="saving()" (click)="save()">Save</button>
 * ```
 */
@Component({
  selector: 'button[uiButton]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './button.html',
  styleUrl: './button.scss',
  host: {
    class: 'ui-button',
    '[class]': 'hostClasses()',
    '[attr.type]': 'type()',
    // A loading button cannot be pressed, but it stays in the tab order and announces
    // itself as busy, so focus is not lost while a request is running.
    '[attr.disabled]': 'disabled() ? "" : null',
    '[attr.aria-disabled]': 'loading() ? "true" : null',
    '[attr.aria-busy]': 'loading() ? "true" : null',
  },
})
export class UiButton {
  /** Visual style. */
  readonly variant = input<ButtonVariant>('primary');
  /** Height and padding. */
  readonly size = input<ButtonSize>('md');
  /** Native button type. Defaults to `button` so it never submits a form by accident. */
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  /** Disables the button. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows a spinner and blocks clicks while keeping focus. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Stretches the button to the width of its container. */
  readonly fullWidth = input(false, { transform: booleanAttribute });

  protected readonly hostClasses = computed(() => ({
    [`ui-button--${this.variant()}`]: true,
    [`ui-button--${this.size()}`]: true,
    'ui-button--loading': this.loading(),
    'ui-button--full': this.fullWidth(),
  }));

  constructor() {
    // A capture listener on the element itself runs before the consumer's (click)
    // binding, so it can stop a second submit while a request is still running.
    const element: HTMLButtonElement = inject(ElementRef).nativeElement;
    const blockWhileLoading = (event: Event) => {
      if (this.loading()) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };
    element.addEventListener('click', blockWhileLoading, { capture: true });
    inject(DestroyRef).onDestroy(() =>
      element.removeEventListener('click', blockWhileLoading, { capture: true }),
    );
  }
}
