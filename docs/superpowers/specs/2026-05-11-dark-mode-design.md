# Dark Mode (Design)

**Date:** 2026-05-11
**App:** `tasks/` (esports practice tracker)
**Stack:** Tailwind v3 class-based dark mode

## Purpose

Add a manual light/dark theme toggle to the header of the tasks app. The
user clicks a sun/moon button to switch themes; the choice persists
across page refreshes. Defaults to light.

## Primary user flow

1. App opens in light mode by default.
2. A sun/moon button sits next to the Coach/Player toggle in the header.
3. Clicking it flips the theme. The whole UI re-skins immediately.
4. Refreshing the page keeps the chosen theme.

## Activation strategy

Tailwind class-based dark mode (`darkMode: 'class'`). When the theme is
`'dark'`, the app adds a `dark` class to `<html>` (`documentElement`).
Any element with `dark:bg-…` / `dark:text-…` variants flips. When the
theme is `'light'`, the class is removed.

OS-level `prefers-color-scheme` is intentionally **not** consulted —
the design called for an explicit user toggle only.

## Data model

```ts
export type Theme = 'light' | 'dark';
```

Storage key: `theme:v1` — value is the literal string `'light'` or
`'dark'`. Anything else (or missing) loads as `'light'`.

## Module layout

| File | Responsibility | Tested? |
|---|---|---|
| `src/lib/theme.ts` | Pure helpers: `loadTheme()`, `saveTheme(t)`, `applyTheme(t)` (mutates `document.documentElement.classList`). | Yes (Vitest) |
| `src/components/ThemeToggle.tsx` | Header button. Renders a sun when light, moon when dark. Calls `onChange`. | No |
| `src/App.tsx` | Owns `theme` state, runs `applyTheme` in an effect, persists via `saveTheme`. | No |
| `tailwind.config.js` | Adds `darkMode: 'class'`. | n/a |
| `RoleToggle.tsx`, `CoachView.tsx`, `PlayerView.tsx` | Existing files gain `dark:` variants on surfaces, borders, and inputs. | No |

`theme.ts` is the only module that touches `localStorage` for the
theme, mirroring how `tasks.ts` owns task storage.

## TDD strategy

Tests cover `src/lib/theme.ts`:

1. `loadTheme()` returns `'light'` when nothing is stored.
2. `loadTheme()` returns `'dark'` when `theme:v1` is `'dark'`.
3. `loadTheme()` returns `'light'` when the stored value is garbage.
4. `saveTheme('dark')` then `loadTheme()` round-trips.
5. `applyTheme('dark')` adds `dark` to `document.documentElement.classList`.
6. `applyTheme('light')` removes it.

`document.documentElement` is provided by Vitest's jsdom env.

## Out of scope

- Following OS `prefers-color-scheme` automatically.
- Smooth color-transition animations.
- Per-route themes, theme presets, or a third "auto" mode.
- Re-skinning chart libraries / images that don't yet exist.

## Verification (manual)

1. `npm run dev` — app loads in light mode.
2. Click the toggle — background, text, list rows all flip to dark.
3. Refresh — still dark.
4. Click toggle again — back to light. Refresh — still light.
5. Both Coach and Player views remain readable in both modes (no
   white-on-white or near-invisible borders).

## Files modified vs created

- **Create:** `src/lib/theme.ts`, `src/lib/theme.test.ts`,
  `src/components/ThemeToggle.tsx`.
- **Modify:** `tailwind.config.js`, `src/App.tsx`,
  `src/components/RoleToggle.tsx`, `src/coach/CoachView.tsx`,
  `src/player/PlayerView.tsx`.
