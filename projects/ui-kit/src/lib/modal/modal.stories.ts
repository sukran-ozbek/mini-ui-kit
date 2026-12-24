import { moduleMetadata } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { UiButton } from '../button/button';
import { UiInput } from '../input/input';
import { UiModal } from './modal';

const meta = preview.meta({
  title: 'Components/Modal',
  component: UiModal,
  decorators: [moduleMetadata({ imports: [UiButton, UiInput] })],
  parameters: {
    // The dialog covers the whole viewport, so each story gets its own frame in the docs.
    docs: {
      story: { inline: false, iframeHeight: '420px' },
      description: {
        component:
          'An accessible modal dialog. Focus moves into it on open, Tab and Shift+Tab stay ' +
          'inside it, Esc or a backdrop click close it, and focus goes back to the button that ' +
          'opened it. Try it with the keyboard only: Tab to the button, Enter, Tab around, Esc.',
      },
    },
  },
  args: {
    title: 'Delete project?',
    size: 'md',
    closeOnEscape: true,
    closeOnBackdrop: true,
    showCloseButton: true,
    closed: fn(),
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    open: { control: false },
  },
  render: (args) => ({
    props: { ...args, isOpen: false },
    template: `
      <button uiButton variant="danger" (click)="isOpen = true">Delete project</button>
      <ui-modal [(open)]="isOpen" [title]="title" [size]="size" [closeOnEscape]="closeOnEscape"
        [closeOnBackdrop]="closeOnBackdrop" [showCloseButton]="showCloseButton" (closed)="closed($event)">
        <p style="margin: 0">
          “Website redesign” and its 24 tasks will be deleted. This cannot be undone.
        </p>
        <ng-container uiModalFooter>
          <button uiButton variant="secondary" (click)="isOpen = false">Cancel</button>
          <button uiButton variant="danger" (click)="isOpen = false">Delete</button>
        </ng-container>
      </ui-modal>
    `,
  }),
});

export const Default = meta.story();

export const OpenOnLoad = meta.story({
  name: 'Open',
  render: (args) => ({
    props: { ...args, isOpen: true },
    template: `
      <button uiButton (click)="isOpen = true">Open again</button>
      <ui-modal [(open)]="isOpen" [title]="title" (closed)="closed($event)">
        <p style="margin: 0">Press Esc, click outside, or use the × button to close.</p>
      </ui-modal>
    `,
  }),
});

export const WithForm = meta.story({
  name: 'With a form',
  args: { title: 'Invite a teammate', size: 'sm' },
  render: (args) => ({
    props: { ...args, isOpen: false },
    template: `
      <button uiButton (click)="isOpen = true">Invite</button>
      <ui-modal [(open)]="isOpen" [title]="title" [size]="size" (closed)="closed($event)">
        <div style="display: grid; gap: 16px">
          <ui-input label="Email" type="email" placeholder="name@company.com" autofocus />
          <ui-input label="Message" hint="Optional." />
        </div>
        <ng-container uiModalFooter>
          <button uiButton variant="secondary" (click)="isOpen = false">Cancel</button>
          <button uiButton (click)="isOpen = false">Send invite</button>
        </ng-container>
      </ui-modal>
    `,
  }),
});

export const StrictClose = meta.story({
  name: 'Close only with buttons',
  args: {
    title: 'Unsaved changes',
    closeOnEscape: false,
    closeOnBackdrop: false,
    showCloseButton: false,
  },
  parameters: {
    docs: {
      description: {
        story: 'For a decision the user has to make: Esc, the backdrop and the × button are off.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, isOpen: false },
    template: `
      <button uiButton variant="secondary" (click)="isOpen = true">Leave page</button>
      <ui-modal [(open)]="isOpen" [title]="title" [closeOnEscape]="closeOnEscape"
        [closeOnBackdrop]="closeOnBackdrop" [showCloseButton]="showCloseButton" (closed)="closed($event)">
        <p style="margin: 0">You have unsaved changes. Leave without saving?</p>
        <ng-container uiModalFooter>
          <button uiButton variant="secondary" (click)="isOpen = false">Stay</button>
          <button uiButton variant="danger" (click)="isOpen = false">Leave</button>
        </ng-container>
      </ui-modal>
    `,
  }),
});
