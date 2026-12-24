# Mini UI Kit

## Goal

A small Angular component library (5 components) with Storybook docs published to GitHub Pages.
Scope is fixed; anything in "Out of scope" must not be built.

## Stack

- Angular 22 workspace with a library project (`projects/ui-kit`), standalone components,
  signal inputs, `model()`, `output()`, OnPush, zoneless
- SCSS design tokens in `src/styles/_tokens.scss`, read as CSS custom properties with defaults
- Storybook 11 (`@storybook/angular-vite`, CSF factories) with the docs and a11y addons;
  deployed to GitHub Pages via GitHub Actions
- Tests: Vitest through `ng test` (jsdom)

## Conventions

- Code, comments, commit messages and README in English.
- Small, focused commits using Conventional Commits (feat:, fix:, test:, docs:, ci:, chore:).
- Selectors use the `ui` prefix; classes are `Ui<Name>`; files have no `.component` suffix.
- Every component file set: `.ts`, `.html`, `.scss`, `.spec.ts`, `.stories.ts`.
- Styles only use tokens through `t.v('<name>')`; never hard-code colours in components.
- Accessibility first: keyboard support, visible focus, correct roles and aria attributes.
- Anything exported must be listed in `src/public-api.ts`.

## Workflow rules

- Before writing code for a step, state the plan in 3-5 bullets.
- After each step: run tests and builds, fix failures, then summarise what changed.
- Never disable or skip a failing test to make the build green.
- Ask before adding a new package.

## Commands

- Storybook: `npm run storybook` → http://localhost:6006
- Test: `npm run test:ci`
- Build: `npm run build && npm run build-storybook`
- Type-check stories: `npm run typecheck:stories`
- Format: `npm run format`

## Out of scope

- Publishing to npm, dark theme, more than 5 components
