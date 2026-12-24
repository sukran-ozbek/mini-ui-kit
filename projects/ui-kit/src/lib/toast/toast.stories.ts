import { ChangeDetectionStrategy, Component, inject, input, OnInit } from '@angular/core';
import { moduleMetadata } from '@storybook/angular-vite';
import preview from '../../../.storybook/preview';
import { UiButton } from '../button/button';
import { ToastPosition, UiToastContainer } from './toast-container';
import { ToastService } from './toast.service';

/** A small page that triggers toasts, as an app would. Only used in Storybook. */
@Component({
  selector: 'ui-toast-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [UiButton, UiToastContainer],
  template: `
    <div style="display: flex; gap: 12px; flex-wrap: wrap">
      <button uiButton (click)="toasts.success('Project saved.', { title: 'Saved' })">
        Success
      </button>
      <button uiButton variant="secondary" (click)="toasts.info('3 new comments on your task.')">
        Info
      </button>
      <button uiButton variant="secondary" (click)="toasts.warning('Your trial ends in 3 days.')">
        Warning
      </button>
      <button
        uiButton
        variant="danger"
        (click)="
          toasts.error('The file could not be uploaded.', { title: 'Upload failed', duration: 0 })
        "
      >
        Error (stays)
      </button>
      <button uiButton variant="ghost" (click)="toasts.clear()">Clear all</button>
    </div>
    <ui-toast-container [position]="position()" />
  `,
})
class ToastDemo implements OnInit {
  readonly position = input<ToastPosition>('top-right');
  readonly showOnLoad = input(false);
  protected readonly toasts = inject(ToastService);

  ngOnInit(): void {
    this.toasts.clear();
    if (this.showOnLoad()) {
      this.toasts.success('Project saved.', { title: 'Saved', duration: 0 });
      this.toasts.info('3 new comments on your task.', { duration: 0 });
      this.toasts.warning('Your trial ends in 3 days.', { duration: 0 });
      this.toasts.error('The file could not be uploaded.', { title: 'Upload failed', duration: 0 });
    }
  }
}

const meta = preview.meta({
  title: 'Components/Toast',
  component: UiToastContainer,
  decorators: [moduleMetadata({ imports: [ToastDemo] })],
  parameters: {
    docs: {
      story: { inline: false, iframeHeight: '360px' },
      description: {
        component:
          'Short messages triggered from code with `ToastService` (`success`, `info`, `warning`, ' +
          '`error`). Put one `<ui-toast-container />` in the root component. The container is a ' +
          'polite live region and errors use `role="alert"`. A toast closes after 5 seconds by ' +
          'default, `duration: 0` keeps it, and the countdown pauses on hover or focus.',
      },
    },
  },
  args: { position: 'top-right' },
  argTypes: {
    position: {
      control: 'select',
      options: [
        'top-right',
        'top-left',
        'top-center',
        'bottom-right',
        'bottom-left',
        'bottom-center',
      ],
    },
  },
  render: (args) => ({
    props: args,
    template: `<ui-toast-demo [position]="position" />`,
  }),
});

export const Default = meta.story();

export const Variants = meta.story({
  name: 'All variants',
  render: (args) => ({
    props: args,
    template: `<ui-toast-demo [position]="position" [showOnLoad]="true" />`,
  }),
});

export const BottomCenter = meta.story({
  args: { position: 'bottom-center' },
});
