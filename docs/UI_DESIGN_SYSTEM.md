# UI Design System — Modernist

Castly follows the **Modernist** design system tokens defined in `src/styles/modernist.css` (sourced from `_ds/modernist-4c6fb589-cf86-4c8a-b3b6-12b97e3cd2d8/`).

## Core Principles
- **Architectural Grid & 2px Rules**: Equal-width grid cells, crisp `2px` dividers (`--color-divider`), and `0px` corner radius (`--radius-sm/md/lg: 0px`) across all cards, inputs, buttons, and modals.
- **Color Tokens**:
  - Ground: `--color-bg` (`#f3f2f2`)
  - Surface: `--color-surface` (`#eae9e9`)
  - Ink: `--color-text` (`#201e1d`)
  - Primary Accent: `--color-accent` (`#ec3013`) with 100–900 OKLCH tonal ramps.
- **Typography**: `Archivo` (`--font-heading` weight `800`, `--font-body` weight `400`).
- **Imagery**: Podcast covers and photographs render through `.grayscale` (`grayscale(1) contrast(1.08)`) to preserve monochrome editorial contrast.
- **Icons**: Consistent `lucide-react` icons across navigation, media controls, dialogs, and external platform links.
