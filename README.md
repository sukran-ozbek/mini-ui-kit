# Mini UI Kit

[![CI](https://github.com/sukran-ozbek/mini-ui-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/sukran-ozbek/mini-ui-kit/actions/workflows/ci.yml)
[![Storybook](https://github.com/sukran-ozbek/mini-ui-kit/actions/workflows/pages.yml/badge.svg)](https://sukran-ozbek.github.io/mini-ui-kit/)
![Angular 22](https://img.shields.io/badge/Angular-22-DD0031)
![Storybook 11](https://img.shields.io/badge/Storybook-11-FF4785)

**Live Storybook: https://mini-ui-kit.vercel.app** (Vercel) · https://sukran-ozbek.github.io/mini-ui-kit/ (GitHub Pages)

A small Angular component library: five accessible components with a typed, consistent API,
themed with design tokens and documented in Storybook. The point of the project is component
design done properly: keyboard and screen reader support, Reactive Forms integration, a small
public API, and docs that show every state.

<!-- Screenshots: save one image per component in docs/images/ and uncomment.
| Button | Input | Modal |
| --- | --- | --- |
| ![Button](docs/images/button.png) | ![Input](docs/images/input.png) | ![Modal](docs/images/modal.png) |
| **Toast** | **Data table** | |
| ![Toast](docs/images/toast.png) | ![Data table](docs/images/data-table.png) | |
-->

## Components

| Component  | Selector                              | Highlights                                                           |
| ---------- | ------------------------------------- | -------------------------------------------------------------------- |
| Button     | `button[uiButton]`                    | 4 variants, 3 sizes, `loading` blocks double submits but keeps focus |
| Input      | `ui-input`                            | `ControlValueAccessor`, label, hint, validation messages after touch |
| Modal      | `ui-modal`                            | Focus trap, Esc and backdrop close, focus return, scroll lock        |
| Toast      | `ToastService` + `ui-toast-container` | Live region, errors as alerts, pause on hover or focus               |
| Data table | `ui-data-table`                       | Sorting, pagination, loading and empty states, `uiCell` templates    |

All components are standalone, `OnPush`, built on signal inputs, `model()` and `output()`,
and run without Zone.js.

## Usage

```ts
import { UiButton, UiInput, UiModal, UiToastContainer, ToastService } from 'ui-kit';

@Component({
  imports: [ReactiveFormsModule, UiButton, UiInput, UiModal, UiToastContainer],
  template: `
    <form [formGroup]="form" (ngSubmit)="save()">
      <ui-input label="Email" type="email" formControlName="email" hint="We never share it." />
      <button uiButton type="submit" [loading]="saving()">Save</button>
    </form>

    <button uiButton variant="danger" (click)="confirmOpen.set(true)">Delete</button>
    <ui-modal [(open)]="confirmOpen" title="Delete project?">
      This cannot be undone.
      <ng-container uiModalFooter>
        <button uiButton variant="secondary" (click)="confirmOpen.set(false)">Cancel</button>
        <button uiButton variant="danger" (click)="delete()">Delete</button>
      </ng-container>
    </ui-modal>

    <ui-toast-container position="top-right" />
  `,
})
export class SettingsPage {
  private readonly toasts = inject(ToastService);
  readonly form = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
  });
  readonly saving = signal(false);
  readonly confirmOpen = signal(false);

  save() {
    this.form.markAllAsTouched();
    if (this.form.valid) this.toasts.success('Settings saved.');
  }
}
```

```html
<ui-data-table caption="Recent orders" [columns]="columns" [data]="orders" [pageSize]="10">
  <ng-template uiCell="status" let-order>
    <span class="badge">{{ order.status }}</span>
  </ng-template>
</ui-data-table>
```

## API

### Button: `button[uiButton]`

| Input                              | Type                                              | Default                                |
| ---------------------------------- | ------------------------------------------------- | -------------------------------------- |
| `variant`                          | `'primary' \| 'secondary' \| 'danger' \| 'ghost'` | `'primary'`                            |
| `size`                             | `'sm' \| 'md' \| 'lg'`                            | `'md'`                                 |
| `type`                             | `'button' \| 'submit' \| 'reset'`                 | `'button'` (never submits by accident) |
| `disabled`, `loading`, `fullWidth` | `boolean`                                         | `false`                                |

It stays a native button, so `(click)` and form submit work as usual. While `loading`, a capture
listener stops clicks before they reach your handler, and the button sets `aria-busy`.

### Input: `ui-input`

| Input                                 | Type                                                                        | Notes                                                            |
| ------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `label`                               | `string`                                                                    | Required                                                         |
| `type`                                | `'text' \| 'email' \| 'password' \| 'number' \| 'search' \| 'tel' \| 'url'` | `'text'`                                                         |
| `placeholder`, `hint`, `autocomplete` | `string`                                                                    |                                                                  |
| `error`                               | `string`                                                                    | A message from outside the form, for example the server          |
| `errorMessages`                       | `Record<string, string \| (error) => string>`                               | Merged over the defaults for `required`, `email`, `minlength`, … |
| `required`                            | `boolean`                                                                   | Also detected from `Validators.required`                         |

Use it with `formControlName`, `[formControl]` or `ngModel`. Messages appear once the field is
touched (or after `markAllAsTouched()`), and the hint and error are linked with `aria-describedby`.

### Modal: `ui-modal`

| Input / output                                        | Type                                                         | Default                            |
| ----------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------- |
| `open` (two-way)                                      | `boolean`                                                    | `false`                            |
| `title`                                               | `string`                                                     | Required, also the accessible name |
| `size`                                                | `'sm' \| 'md' \| 'lg'`                                       | `'md'`                             |
| `closeOnEscape`, `closeOnBackdrop`, `showCloseButton` | `boolean`                                                    | `true`                             |
| `(closed)`                                            | `'escape' \| 'backdrop' \| 'close-button' \| 'programmatic'` |                                    |

Projected content goes in the body; put actions in an element with the `uiModalFooter` attribute.
Initial focus goes to an `[autofocus]` element, else the first focusable element in the content.

### Toast: `ToastService` and `ui-toast-container`

```ts
toasts.success('Saved.');
toasts.error('Upload failed.', { title: 'Error', duration: 0 }); // 0 = stays until dismissed
const id = toasts.info('Syncing…');
toasts.dismiss(id);
```

Defaults (`duration: 5000`, `maxVisible: 5`) can be changed with
`{ provide: TOAST_CONFIG, useValue: { duration: 8000 } }`. The container takes a `position`
(`top-right`, `top-left`, `top-center`, `bottom-right`, `bottom-left`, `bottom-center`).

### Data table: `ui-data-table`

| Input                                     | Type                                    | Notes                                                                             |
| ----------------------------------------- | --------------------------------------- | --------------------------------------------------------------------------------- |
| `columns`                                 | `TableColumn<T>[]`                      | `key`, `header`, `sortable`, `align`, `width`, `value(row)`, `format(value, row)` |
| `data`                                    | `T[]`                                   |                                                                                   |
| `caption`                                 | `string`                                | Required; `hideCaption` keeps it for screen readers only                          |
| `loading`                                 | `boolean`                               | Sets `aria-busy` and shows a loading row                                          |
| `emptyText`, `loadingText`                | `string`                                |                                                                                   |
| `pageSizeOptions`                         | `number[]`                              | `[5, 10, 25, 50]`                                                                 |
| `trackBy`                                 | `(row: T) => unknown`                   |                                                                                   |
| `sort`, `pageIndex`, `pageSize` (two-way) | `SortState \| null`, `number`, `number` | `null`, `0`, `10`                                                                 |

Sorting cycles ascending → descending → original order, is stable, compares text in natural
order (`item 2` before `item 10`) and keeps empty values last.

## Theming

Every colour, size and radius is a token in
[`_tokens.scss`](projects/ui-kit/src/styles/_tokens.scss), exposed as a CSS custom property
`--ui-<name>`. Components read the property and fall back to the default, so they work without
any global CSS. Re-theme at run time:

```css
:root {
  --ui-color-primary: #0e7c66;
  --ui-color-primary-hover: #0a5e4d;
  --ui-radius-md: 4px;
}
```

To write every token out as a custom property, add the theme file to the app's global
styles (`"styles": ["node_modules/ui-kit/styles/theme.scss"]` in `angular.json`), or set
your own values in Sass at build time:

```scss
@use 'pkg:ui-kit/styles/tokens';
:root {
  @include tokens.custom-properties(
    (
      'color-primary': #0e7c66,
    )
  );
}
```

## Accessibility

- A visible focus ring on every interactive element (`:focus-visible`)
- Labels and `aria-describedby` / `aria-invalid` on inputs, `aria-sort` on sortable headers,
  `aria-busy` on loading states, a polite live region for toasts and `role="alert"` for errors
- Modal: `role="dialog"`, `aria-modal`, focus trap and focus return
- Default text colours meet WCAG AA contrast; animations respect `prefers-reduced-motion`
- Storybook's Accessibility panel runs axe on every story

## Project structure

```
projects/ui-kit/
  .storybook/            Storybook config (main, preview, global styles)
  src/
    styles/              _tokens.scss (design tokens), theme.scss
    lib/
      button/            button.ts, .html, .scss, .spec.ts, .stories.ts
      input/
      modal/             + focusable.ts (focus trap helper)
      toast/             toast.service.ts, toast-container.ts
      data-table/        data-table.ts, cell.ts (uiCell), sort.ts (pure sort helpers)
    public-api.ts        everything the package exports
```

## Getting started

Requires Node.js 22.

```bash
npm install
npm run storybook        # http://localhost:6006
npm run test:ci          # component tests (Vitest + jsdom)
npm run build            # builds the library to dist/ui-kit
npm run build-storybook  # static Storybook in storybook-static/
```

## Tests and CI

There are 23 tests (Vitest through `ng test`) for each component's behaviour: button loading
blocks clicks, form value sync and validation messages, the modal's focus trap, Esc, backdrop
and focus return, toast timers with pause and resume, and table sorting, paging and states.

[`ci.yml`](.github/workflows/ci.yml) checks formatting, runs the tests, builds the library,
type-checks the stories and builds Storybook on every push and pull request.

## Publishing Storybook to GitHub Pages

[`pages.yml`](.github/workflows/pages.yml) builds Storybook and deploys it on every push to
`main`. It needs a one-time switch in the repository:

1. Open the repository on GitHub → **Settings** → **Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Open **Actions** → **Deploy Storybook to GitHub Pages** → **Run workflow** (or push to `main`).
4. When the run is green, Storybook is live at `https://<your-user>.github.io/mini-ui-kit/`.

GitHub Pages on the free plan needs a public repository.

## Out of scope

Publishing to npm, a dark theme, and more than five components.

## License

[MIT](LICENSE)
