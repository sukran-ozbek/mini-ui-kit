import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { UiButton } from './button';

@Component({
  imports: [UiButton],
  template: `
    <button
      uiButton
      [variant]="variant()"
      [disabled]="disabled()"
      [loading]="loading()"
      (click)="clicks = clicks + 1"
    >
      Save
    </button>
  `,
})
class Host {
  readonly variant = signal<'primary' | 'danger'>('primary');
  readonly disabled = signal(false);
  readonly loading = signal(false);
  clicks = 0;
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
  return { fixture, host: fixture.componentInstance, button };
}

describe('UiButton', () => {
  it('renders a native button of type "button" with the variant class', async () => {
    const { fixture, host, button } = await setup();

    expect(button.type).toBe('button');
    expect(button.classList).toContain('ui-button--primary');
    expect(button.textContent?.trim()).toBe('Save');

    host.variant.set('danger');
    await fixture.whenStable();
    expect(button.classList).toContain('ui-button--danger');
    expect(button.classList).not.toContain('ui-button--primary');
  });

  it('is disabled with the disabled input', async () => {
    const { fixture, host, button } = await setup();

    host.disabled.set(true);
    await fixture.whenStable();

    expect(button.disabled).toBe(true);
  });

  it('blocks clicks while loading but stays focusable and announces busy', async () => {
    const { fixture, host, button } = await setup();

    host.loading.set(true);
    await fixture.whenStable();
    button.click();

    expect(host.clicks).toBe(0);
    expect(button.disabled).toBe(false);
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.querySelector('.ui-button__spinner')).not.toBeNull();

    host.loading.set(false);
    await fixture.whenStable();
    button.click();
    expect(host.clicks).toBe(1);
  });
});
