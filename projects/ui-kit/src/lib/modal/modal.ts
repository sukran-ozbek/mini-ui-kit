import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import { getFocusable } from './focusable';

export type ModalSize = 'sm' | 'md' | 'lg';
export type ModalCloseReason = 'escape' | 'backdrop' | 'close-button' | 'programmatic';

let nextId = 0;

/**
 * An accessible modal dialog.
 *
 * - `role="dialog"`, `aria-modal` and a labelled title
 * - focus moves into the dialog on open, is trapped inside with Tab / Shift+Tab, and goes back
 *   to the element that opened it on close
 * - Esc and a click on the backdrop close it (both can be turned off)
 * - page scroll is locked while it is open
 *
 * ```html
 * <ui-modal [(open)]="confirmOpen" title="Delete project?">
 *   This cannot be undone.
 *   <ng-container uiModalFooter>
 *     <button uiButton variant="secondary" (click)="confirmOpen.set(false)">Cancel</button>
 *     <button uiButton variant="danger" (click)="delete()">Delete</button>
 *   </ng-container>
 * </ui-modal>
 * ```
 */
@Component({
  selector: 'ui-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './modal.html',
  styleUrl: './modal.scss',
})
export class UiModal {
  /** Whether the dialog is shown. Two-way bindable: `[(open)]`. */
  readonly open = model(false);
  /** Dialog title. Also its accessible name. */
  readonly title = input.required<string>();
  readonly size = input<ModalSize>('md');
  readonly closeOnEscape = input(true, { transform: booleanAttribute });
  readonly closeOnBackdrop = input(true, { transform: booleanAttribute });
  readonly showCloseButton = input(true, { transform: booleanAttribute });
  /** Accessible label of the × button. */
  readonly closeLabel = input('Close dialog');
  /** Emits once each time the dialog closes, with what closed it. */
  readonly closed = output<ModalCloseReason>();

  protected readonly titleId = `ui-modal-title-${nextId++}`;
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);

  private wasOpen = false;
  private returnFocusTo: HTMLElement | null = null;
  private previousBodyOverflow = '';
  private closeReason: ModalCloseReason = 'programmatic';
  private pressStartedOnBackdrop = false;

  private readonly keepFocusInside = (event: FocusEvent) => {
    const panel = this.panel()?.nativeElement;
    if (panel && event.target instanceof Node && !panel.contains(event.target)) {
      this.focusInitial(panel);
    }
  };

  constructor() {
    effect(() => {
      const open = this.open();
      untracked(() => (open ? this.handleOpened() : this.handleClosed()));
    });
    inject(DestroyRef).onDestroy(() => {
      if (this.wasOpen) this.teardown(false);
    });
  }

  /** Closes the dialog. Use it from the projected content, or call it through a template ref. */
  close(reason: ModalCloseReason = 'programmatic'): void {
    if (!this.open()) return;
    this.closeReason = reason;
    this.open.set(false);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.closeOnEscape()) {
      event.stopPropagation();
      this.close('escape');
      return;
    }
    if (event.key === 'Tab') {
      this.trapTab(event);
    }
  }

  protected onBackdropPointerDown(event: PointerEvent | MouseEvent): void {
    // Only a press that starts on the backdrop closes the dialog, so selecting text inside
    // the panel and releasing the mouse outside it does not.
    this.pressStartedOnBackdrop = event.target === event.currentTarget;
  }

  protected onBackdropClick(event: MouseEvent): void {
    const onBackdrop = event.target === event.currentTarget && this.pressStartedOnBackdrop;
    this.pressStartedOnBackdrop = false;
    if (onBackdrop && this.closeOnBackdrop()) {
      this.close('backdrop');
    }
  }

  private trapTab(event: KeyboardEvent): void {
    const panel = this.panel()?.nativeElement;
    if (!panel) return;
    const focusable = getFocusable(panel);
    if (focusable.length === 0) {
      event.preventDefault();
      panel.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = this.document.activeElement;
    if (event.shiftKey && (active === first || active === panel)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  private handleOpened(): void {
    if (this.wasOpen) return;
    this.wasOpen = true;
    this.closeReason = 'programmatic';
    const active = this.document.activeElement;
    this.returnFocusTo = active instanceof HTMLElement ? active : null;
    this.previousBodyOverflow = this.document.body.style.overflow;
    this.document.body.style.overflow = 'hidden';
    this.document.addEventListener('focusin', this.keepFocusInside);
    // The panel is rendered in this change detection pass; focus it once it is in the DOM.
    afterNextRender(
      () => {
        const panel = this.panel()?.nativeElement;
        if (panel) this.focusInitial(panel);
      },
      { injector: this.injector },
    );
  }

  private handleClosed(): void {
    if (!this.wasOpen) return;
    this.teardown(true);
    this.closed.emit(this.closeReason);
  }

  private teardown(restoreFocus: boolean): void {
    this.wasOpen = false;
    this.document.removeEventListener('focusin', this.keepFocusInside);
    this.document.body.style.overflow = this.previousBodyOverflow;
    if (restoreFocus && this.returnFocusTo?.isConnected) {
      this.returnFocusTo.focus();
    }
    this.returnFocusTo = null;
  }

  /** `[autofocus]` first, then the first focusable element in the body or footer, then the panel. */
  private focusInitial(panel: HTMLElement): void {
    const target =
      panel.querySelector<HTMLElement>('[autofocus]') ??
      getFocusable(panel.querySelector('.ui-modal__content') ?? panel)[0] ??
      getFocusable(panel)[0] ??
      panel;
    target.focus();
  }
}
