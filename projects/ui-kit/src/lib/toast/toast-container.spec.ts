import { TestBed } from '@angular/core/testing';
import { UiToastContainer } from './toast-container';
import { ToastService } from './toast.service';

describe('UiToastContainer', () => {
  afterEach(() => TestBed.inject(ToastService).clear());

  it('renders toasts in a live region, errors as alerts, and dismisses on click', async () => {
    const fixture = TestBed.createComponent(UiToastContainer);
    const service = TestBed.inject(ToastService);
    const root: HTMLElement = fixture.nativeElement;

    service.success('Project saved.', { duration: 0 });
    service.error('Upload failed.', { title: 'Error', duration: 0 });
    await fixture.whenStable();

    expect(root.querySelector('[aria-live="polite"]')).not.toBeNull();
    const toasts = root.querySelectorAll<HTMLElement>('.ui-toast');
    expect(toasts).toHaveLength(2);
    expect(toasts[0].getAttribute('role')).toBeNull();
    expect(toasts[1].getAttribute('role')).toBe('alert');
    expect(toasts[1].textContent).toContain('Upload failed.');

    toasts[0]
      .querySelector<HTMLButtonElement>('button[aria-label="Dismiss notification"]')!
      .click();
    await fixture.whenStable();

    expect(root.querySelectorAll('.ui-toast')).toHaveLength(1);
    expect(service.toasts().map((t) => t.message)).toEqual(['Upload failed.']);
  });
});
