import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ToastService, ToastVariant } from './toast.service';

export type ToastPosition =
  'top-right' | 'top-left' | 'top-center' | 'bottom-right' | 'bottom-left' | 'bottom-center';

/**
 * Renders the toasts of `ToastService`. Add it once, usually in the root component.
 *
 * The container is a polite live region, so screen readers read new toasts without moving
 * focus. Errors use `role="alert"` to be read at once. A toast's countdown pauses while the
 * pointer or keyboard focus is on it.
 */
@Component({
  selector: 'ui-toast-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './toast-container.html',
  styleUrl: './toast-container.scss',
  host: {
    class: 'ui-toast-container',
    '[class]': '"ui-toast-container--" + position()',
  },
})
export class UiToastContainer {
  readonly position = input<ToastPosition>('top-right');
  /** Accessible label of each dismiss button. */
  readonly dismissLabel = input('Dismiss notification');

  protected readonly service = inject(ToastService);

  protected roleFor(variant: ToastVariant): 'alert' | null {
    return variant === 'error' ? 'alert' : null;
  }
}
