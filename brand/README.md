# Jibby Branding Layer

This folder contains the **source assets and tooling** for the Jibby rebrand of the upstream `paperclipai/paperclip` project. It is additive (a new folder; the upstream has nothing here), so it never conflicts with upstream merges.

## Layout

| File | Purpose |
|---|---|
| `jibby-logo.png` | Source logo — high resolution (2500×2500 RGBA). Single source of truth. |
| `generate-icons.mjs` | Node script that resizes `jibby-logo.png` into the icon set required by `ui/public/`. |

## Regenerating the icon set

Whenever the logo changes, drop the new master PNG over `jibby-logo.png` and re-run:

```bash
# from repo root
node brand/generate-icons.mjs
```

This rewrites the following files in `ui/public/`:

- `favicon.ico` (multi-resolution: 16, 32, 48)
- `favicon.svg` (embeds the resized PNG inside an SVG wrapper)
- `favicon-16x16.png`
- `favicon-32x32.png`
- `apple-touch-icon.png` (180×180)
- `android-chrome-192x192.png`
- `android-chrome-512x512.png`

> The script requires `sharp`. Install once at repo root with `pnpm add -w -D sharp` (or `npm install --no-save sharp` for a one-off run).

## Rebrand architecture (keep this in mind when resolving upstream merges)

We minimize upstream merge conflicts by:

1. **Centralizing brand constants** in `ui/src/lib/brand.ts` (`BRAND_NAME`, etc.). Components reference the constant, not the literal "Jibby" — so future upstream changes to a component's logic don't conflict with the brand token.
2. **Additive files preferred** over modifying upstream files. `brand/`, `BRANDING.md`, and `ui/src/lib/brand.ts` are new and conflict-free.
3. **For unavoidable edits** to upstream files: change a single token, not whole strings.
4. **Branch isolation**: all rebrand commits live on `jibby-branding`. The `master` branch tracks upstream (`paperclipai/paperclip`) so updates can be pulled cleanly:
   ```bash
   git fetch upstream
   git checkout master
   git merge upstream/master
   git checkout jibby-branding
   git rebase master            # or merge if you prefer
   ```
5. **Small thematic commits** (assets, constants, strings, color tokens) — easier to rebase on new upstream than one giant blob.

## Surfaces touched by the rebrand

| Surface | File(s) | Conflict risk |
|---|---|---|
| Icons | `ui/public/favicon.*`, `apple-touch-icon.png`, `android-chrome-*.png` | Low (upstream rarely changes these) |
| App title | `ui/index.html` (`<title>`, `apple-mobile-web-app-title`) | Low |
| PWA manifest | `ui/public/site.webmanifest` (`name`, `short_name`, `description`) | Low |
| Brand constants | `ui/src/lib/brand.ts` (new file) | None (new file) |
| Brand wordmark / copy | Components importing `BRAND_NAME` from `ui/src/lib/brand.ts` | Medium (one-token edits) |
| Color palette | `ui/src/index.css` (Tailwind `@theme` tokens) | Medium |
