# UI Design System — Modernist

Castly follows the **Modernist** design system tokens defined in `src/styles/modernist.css` (sourced from `_ds/modernist-4c6fb589-cf86-4c8a-b3b6-12b97e3cd2d8/`).

## Core Principles
- **Let layout explain**: No eyebrow labels, badge pills, accent stripes, or cards inside cards. Groups are separated by space and one `1px` rule (`--color-divider`).
- **Square geometry**: `0px` corner radius (`--radius-sm/md/lg`). Heavier `2px` ink rules are reserved for primary inputs and the player.
- **Color Tokens**:
  - Ground: `--color-bg` (`#ffffff`)
  - Surface: `--color-surface` (`#f1f0ee`)
  - Ink: `--color-text` (`#1b1a19`), secondary ink `--color-muted` (`#5f5b58`)
  - Accent: `--color-accent` (`#c8280f`) for primary actions, active states and playback only. Covers without artwork use `--color-accent-800`, ink-grey or neutral. Use `--color-accent-400` (`#ff6a4d`) on dark.
  - Control edges: `--color-control`.
- **Typography**: `Cabinet Grotesk` headings (Fontshare), `Archivo` body, `IBM Plex Sans Arabic` for Arabic. The last two are served from `src/assets/fonts`; the Cabinet Grotesk licence forbids keeping its files in a public repository. Six sizes only: `--text-sm` 13, `--text-base` 15, `--text-md` 18, `--text-lg` 24, `--text-xl` 28-36, `--text-2xl` 36-56. Arabic headings take no letter-spacing.
- **Imagery**: Podcast covers render in full colour and carry the page.
- **Icons**: Phosphor, imported through `src/components/icons.js`. Use only where an icon carries meaning.

## Motion
Motion shows where something came from or that a press registered. Nothing moves on scroll or while idle; loading stand-ins may pulse.
- **Tokens**: `--dur-fast` 160ms (presses, icon swaps, exits), `--dur-base` 240ms (entrances, travelling lines), `--ease-out`. Only the cover transition is longer, at 300ms.
- **Properties**: animate `transform`, `opacity` and colour only.
- **Cover to show page**: wrap the click in `openWithCover` (`src/utils/motion.js`); the destination `CoverArt` takes `hero`. Browsers without View Transitions navigate normally.
- **Overlays**: `usePresence` keeps the element mounted until its exit has played. The drawer follows the reading direction.
- **Tabs and nav**: one `ActiveLine` per bar slides to the item marked `data-on="true"`.
- **Paired icons**: `IconSwap` for play/pause and saved/unsaved.
- **Loading**: lists and pages use `Skeleton` with the same row shape as the content, never a bare loading line.
- **Reduced motion**: `prefers-reduced-motion` turns all of this off in `app.css`; code paths check `motionAllowed()`.
