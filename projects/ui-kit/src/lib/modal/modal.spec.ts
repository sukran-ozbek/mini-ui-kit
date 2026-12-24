import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ModalCloseReason, UiModal } from './modal';

@Component({
  imports: [UiModal],
  template: `
    <button id="opener" (click)="open.set(true)">Open</button>
    <ui-modal [(open)]="open" title="Delete project?" (closed)="reasons.push($event)">
      <p>This cannot be undone.</p>
      <ng-container uiModalFooter>
        <button id="cancel" (click)="open.set(false)">Cancel</button>
        <button id="delete">Delete</button>
      </ng-container>
    </ui-modal>
  `,
})
class Host {
  readonly open = signal(false);
  readonly reasons: ModalCloseReason[] = [];
}

async function openModal() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const root: HTMLElement = fixture.nativeElement;
  document.body.appendChild(root);
  const opener = root.querySelector<HTMLButtonElement>('#opener')!;
  opener.focus();
  opener.click();
  await fixture.whenStable();
  const dialog = root.querySelector<HTMLElement>('[role="dialog"]')!;
  return { fixture, host: fixture.componentInstance, root, opener, dialog };
}

function press(target: Element, key: string, shiftKey = false) {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey, bubbles: true }));
}

describe('UiModal', () => {
  afterEach(() => document.body.replaceChildren());

  it('opens as a labelled modal dialog and moves focus inside', async () => {
    const { dialog } = await openModal();

    expect(dialog.getAttribute('aria-modal')).toBe('true');
    const title = document.getElementById(dialog.getAttribute('aria-labelledby')!);
    expect(title?.textContent).toBe('Delete project?');
    expect(document.activeElement?.id).toBe('cancel');
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('closes on Escape, reports why, and returns focus to the opener', async () => {
    const { fixture, host, root, opener } = await openModal();

    press(document.activeElement!, 'Escape');
    await fixture.whenStable();

    expect(host.open()).toBe(false);
    expect(host.reasons).toEqual(['escape']);
    expect(root.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(opener);
    expect(document.body.style.overflow).toBe('');
  });

  it('traps Tab and Shift+Tab inside the dialog', async () => {
    const { dialog } = await openModal();
    const close = dialog.querySelector<HTMLButtonElement>('.ui-modal__close')!;
    const last = dialog.querySelector<HTMLButtonElement>('#delete')!;

    last.focus();
    press(last, 'Tab');
    expect(document.activeElement).toBe(close);

    press(close, 'Tab', true);
    expect(document.activeElement).toBe(last);
  });

  it('closes on a backdrop click but not on a click inside the panel', async () => {
    const { fixture, host, root, dialog } = await openModal();
    const backdrop = root.querySelector<HTMLElement>('.ui-modal__backdrop')!;

    dialog.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    dialog.click();
    await fixture.whenStable();
    expect(host.open()).toBe(true);

    backdrop.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    backdrop.click();
    await fixture.whenStable();
    expect(host.open()).toBe(false);
    expect(host.reasons).toEqual(['backdrop']);
  });
});
