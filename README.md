# 🔍 global-color-picker

<!--
<p align="center">
    <img src="assets/icon512.png" width="200" alt="icon" />
</p> -->

<p align="center">
    <img src="assets/banners/github-banner-1280x640.png" alt="Global Color Picker banner" width="100%" />
</p>

<a href="https://chrome.google.com/webstore/detail/global-color-picker/iohmkhahkpicmogdfbnjkejnilbaccgg?hl=zh-TW&authuser=0">
<img src="https://img.shields.io/chrome-web-store/users/iohmkhahkpicmogdfbnjkejnilbaccgg" alt="users" />
</a>

## 🔧 Installation

https://chrome.google.com/webstore/detail/global-color-picker/iohmkhahkpicmogdfbnjkejnilbaccgg?hl=zh-TW&authuser=0

## 👋 Introduction

A lightweight Google Chrome extension for picking colors anywhere on your screen inside a floating, see-through glassmorphism overlay.

- Supported browsers: Chrome / Edge >= 95 or Opera (with `EyeDropper` API support).
- **Note:** Browser extensions cannot inject overlays onto restricted pages (`chrome://`, `edge://`, `about:`, or the Chrome Web Store). Clicking the toolbar icon on those pages briefly shows a `!` badge.

## 🛠️ Features

1. **Floating Glassmorphism Overlay**: Click the toolbar icon to toggle a draggable, rounded, frosted-glass panel over the active webpage (`Escape` or `×` to close).
2. **Global Screen Color Picking**: Select colors anywhere inside or outside the browser using the native `EyeDropper` API. The overlay automatically hides while picking and restores afterwards.
3. **Instant Copy & Formats**: Auto-copies picked colors to the clipboard and offers one-click copy for **HEX**, **RGB**, and **HSL** values (plus **HSV**, **CMYK**, and **OKLCH** inside Details).
4. **Synced Single-Line History**: Saves picked colors to `chrome.storage.sync` (`colorArrStore`). Displays up to 12 swatches on one line, with a `...` overflow button opening a scrollable modal for remaining colors.
5. **Draggable Color Details Panel**: Click the palette icon beside the Trash button to open a non-blocking, draggable glass panel featuring:
   - **Overview**: `HEX`, `RGB`, `HSL`, `HSV`, `CMYK`, `OKLCH`, luminance, temperature, tone, chroma, family name, and **WCAG 2.1 contrast** checks (`AA` / `AAA` / `Large`) against white and black.
   - **Ring & Harmonies**: Interactive 360° color ring with SVG guide lines, 5 harmony modes (**Complementary**, **Analogous**, **Triadic**, **Split-Complementary**, **Tetradic**), plus side-by-side **Hue Complement (H+180°)** and **RGB Opposite (Invert)**.
   - **Tints & Tones**: 5-step **Tints**, **Shades**, and **Tones** progressions with click-to-copy and live `"Use"` actions.

## 🧱 Tech Stack

- **Extension Framework**: [Plasmo](https://docs.plasmo.com/) `0.90.5` (Manifest V3 CSUI + background service worker)
- **UI**: React `19`, Mantine `9` (per-component CSS subset), `@tabler/icons-react`, `react-hot-toast`
- **Storage**: `@plasmohq/storage` (`chrome.storage.sync`)
- **Tooling**: TypeScript `6`, Prettier `3`, `@ianvs/prettier-plugin-sort-imports`, Node built-in test runner (`node:test`)

## 💻 Development

```bash
yarn install       # Install dependencies
yarn dev           # Start Plasmo dev server
yarn build         # Build production bundle to build/chrome-mv3-prod
yarn package       # Create Chrome Web Store zip in build/
yarn test          # Run unit tests (node:test)
yarn typecheck     # Run TypeScript check
yarn fmt           # Format source files with Prettier
yarn fmt:check     # Verify formatting
```

> **Note:** Stop `yarn dev` before running `yarn build` / `yarn package` on Windows, since Parcel keeps `.plasmo/cache/parcel/data.mdb` locked while watching.

## 📚 References

https://developer.mozilla.org/en-US/docs/Web/API/EyeDropper_API

## 🔐 License

MIT License
