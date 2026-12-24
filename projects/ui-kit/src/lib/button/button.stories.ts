import preview from '../../../.storybook/preview';
import { UiButton } from './button';

const meta = preview.meta({
  title: 'Components/Button',
  component: UiButton,
  parameters: {
    docs: {
      description: {
        component:
          'A styled native `<button>` used as an attribute component: `<button uiButton>`. ' +
          'Keyboard, form submit and `(click)` keep working as on any button. ' +
          'While `loading`, clicks are blocked but the button keeps focus and sets `aria-busy`.',
      },
    },
  },
  args: {
    variant: 'primary',
    size: 'md',
    type: 'button',
    disabled: false,
    loading: false,
    fullWidth: false,
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'danger', 'ghost'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    type: { control: 'inline-radio', options: ['button', 'submit', 'reset'] },
  },
  render: (args) => ({
    props: args,
    template: `
      <button uiButton [variant]="variant" [size]="size" [type]="type" [disabled]="disabled"
        [loading]="loading" [fullWidth]="fullWidth">Save changes</button>
    `,
  }),
});

export const Default = meta.story();

export const Variants = meta.story({
  render: () => ({
    template: `
      <div style="display: flex; gap: 12px; flex-wrap: wrap">
        <button uiButton variant="primary">Primary</button>
        <button uiButton variant="secondary">Secondary</button>
        <button uiButton variant="danger">Delete</button>
        <button uiButton variant="ghost">Ghost</button>
      </div>
    `,
  }),
});

export const Sizes = meta.story({
  render: () => ({
    template: `
      <div style="display: flex; gap: 12px; align-items: center">
        <button uiButton size="sm">Small</button>
        <button uiButton size="md">Medium</button>
        <button uiButton size="lg">Large</button>
      </div>
    `,
  }),
});

export const Disabled = meta.story({
  args: { disabled: true },
});

export const Loading = meta.story({
  args: { loading: true },
  parameters: {
    docs: {
      description: {
        story:
          'Shows a spinner, sets `aria-busy` and ignores clicks, so a form cannot be sent twice.',
      },
    },
  },
});

export const FullWidth = meta.story({
  args: { fullWidth: true },
});
