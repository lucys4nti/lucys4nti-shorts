# Visual & Motion Design System (InsiderForce 2.5D UI Style)

## Color & Typography Tokens (`ThemeConfig`)
- **Canvas background:** `#F7F7F7` with architectural dot/crosshair grid (`#E4E4E7`), soft top/bottom vignette fades, and subtle centered bottom watermark (`rgba(17, 17, 17, 0.16)`).
- **Primary text:** `#111111` (active spoken words, bold emphasis).
- **Muted text:** `#9CA3AF` (upcoming unspoken words at ~38% opacity before snapping dark).
- **Primary accent:** `#D97757` (terracotta orange for starbursts, progress bars, connector arrows, and `accent` keywords).
- **Font stack:** `'Inter', 'SF Pro Display', 'Segoe UI', system-ui, -apple-system, sans-serif`.

## YouTube Shorts Safe Margins (`1080×1920`)
- Top padding: `220px` (clears YouTube closed captions and top overlays).
- Bottom padding: `270px` (clears channel handle, title bar, and watermark at `bottom: 185px`).
- Side padding: `64px` (clears right-side like/comment/share rail).
- `MacbookMockup` floating badges: keep `xOffset` around `±355px` and `yOffset` spaced by `145px` so badges frame the laptop edges without covering screen text.

## Scene Types (`src/scenes/SceneRenderer.tsx`)
1. `hook-portrait` — Kinetic headline + `StarburstPortrait` (B&W circular portrait/silhouette over rotating terracotta starburst + die-cut sticker badge).
2. `hook-device` — Kinetic headline + `MacbookMockup` + 3 floating badges + optional `LOADING...` bar.
3. `list-card` — Kinetic headline + `FloatingCard` (`repo`, `profile`, `terminal`, or `image` from `public/`).
4. `diagram-flow` — Kinetic headline + `IconBadge` + animated dashed `ConnectorArrow` + `FloatingCard`.
5. `bullets-compare` — Kinetic headline + staggered `✦` floating cards (`highlight: true` for `#111111` dark contrast card).
6. `cta-end` — Kinetic headline + prominent framed keyword badge + action subtext.

## Transitions (`src/components/TransitionWrapper.tsx`)
- `pop-zoom`: Hook openers & `#1` reveals (scale `0.84 -> 1.0` spring + motion blur decay).
- `whip-up`: Vertical energy push (`220px -> 0` spring).
- `whip-left`: Horizontal card swipe (`320px -> 0` -> `-240px`).
- `slide-clean`: Smooth vertical slide (`90px -> 0`).
