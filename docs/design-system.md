# Brindavan design system

The public site and the client portal share one token set. The public site is always
light (white canvas, Brindavan purple). The portal adds a dark theme that is neutral
graphite. Purple appears in dark mode only where it carries meaning: the active nav item,
primary actions, focus rings, links and chart series.

Source of truth: `src/app/globals.css` (CSS variables) → `tailwind.config.ts` (semantic
colour names). Components use semantic classes (`bg-surface`, `text-fg-muted`,
`border-line`) and never raw hex, so one `.dark` class re-themes everything.

## Colour

Tokens are stored as RGB channels (`--fg: 22 19 29`) so Tailwind alpha modifiers work
(`bg-primary/10`).

| Role | Tailwind | Light | Dark |
|---|---|---|---|
| Page | `bg-canvas` | `#FFFFFF` | `#0A0A0A` |
| Card / chart surface | `bg-surface` | `#FFFFFF` | `#141414` |
| Table head, input, sidebar | `bg-surface-2` | `#F9F8FC` | `#1A1A1A` |
| Track, pressed | `bg-surface-3` | `#F1EEF6` | `#262626` |
| Hairline | `border-line` | `#ECE9F1` | `#262626` |
| Input border, divider | `border-line-strong` | `#DDD8E6` | `#333333` |
| Primary ink | `text-fg` | `#16131D` | `#EDEDED` |
| Secondary ink | `text-fg-muted` | `#57536A` (7.4:1) | `#A3A3A3` (8.0:1) |
| Meta ink | `text-fg-subtle` | `#757188` (4.7:1) | `#808080` (4.9:1) |
| Accent text / indicator | `text-primary` | `#6B3FA0` | `#B193E6` |
| Button fill | `bg-primary-solid` | `#6B3FA0` | `#6B3FA0` |
| Soft chip / track | `bg-primary-soft` | `#F5F0FA` | `#1F1F1F` (neutral) |
| Success / warning / danger text | `text-success` … | `#03874B` / `#B55408` / `#C8281E` | `#4ADE80` / `#F5B43C` / `#F87171` |

The light theme uses violet-tinted neutrals so the purple feels native. The dark theme
uses zero-hue greys on purpose. A purple-tinted dark mode looks generic and fights the
accent.

### Charts

Validated with the dataviz palette checker (all-pairs, CVD-simulated). Charts cap at
three categorical series; a fourth hue fails the normal-vision floor.

| Slot | Light (on `#FFFFFF`) | Dark (on `#141414`) |
|---|---|---|
| `series-1` | `#6B3FA0` | `#9D7AD6` |
| `series-2` | `#0E9A6C` | `#22A67A` |
| `series-3` | `#E4602C` | `#E0672F` |

Status colours (`status-good #0CA30C`, `status-warning #FAB219`, `status-critical #D03B3B`)
are reserved for state, and always ship with an icon and a label.

Mark rules: 2px lines; bars ≤ 24px with a 4px rounded data end and a square baseline;
2px surface gap between stacked segments; 2px surface ring on end dots; solid 1px
gridlines; area fill ≈ 10% wash. Hero figures use DM Sans (never the serif), with
proportional digits. Tables and axes use `tabular-nums`.

## Type

DM Sans for everything in the product. DM Serif Display italic is reserved for one
emphasised word in marketing headlines. Dashboard scale: page title `clamp(1.6rem, 2.6vw, 2.1rem)`
bold at -0.02em; card title 15px semibold; body 14px; meta 12px; eyebrow 12px, 0.16em
tracking, uppercase, `text-primary`.

## Elevation and shape

Hairline first, shadow second. `shadow-elev-1` (cards at rest), `elev-2` (hover, toasts),
`elev-3` (tooltips, drawer). Radii: cards `rounded-2xl` (16px), controls `rounded-xl`
(12px), chips `rounded-full`. Controls are 40px tall (32px small).

## Motion

| Use | Spec |
|---|---|
| Page entrance | `.enter`: 700ms `cubic-bezier(0.22,1,0.36,1)`, 10px rise plus 4px blur, staggered 60ms via `--enter-delay`. CSS only, so content paints from server HTML. |
| Sidebar, drawer, active pill | 300ms `ease-drawer` = `cubic-bezier(0.32,0.72,0,1)` |
| Charts | eased tween (no spring overshoot on data), starts on scroll-into-view; area chart reveals left→right over 1.4s; bars stagger left→right |
| Numbers | count up on first view; glide from the old value to the new one on refresh |
| Theme switch | 300ms colour-only cross-fade |
| Reduced motion | global CSS kill switch plus every JS animation hook jumps to its final frame |

## Sidebar interaction

- Widths: 264px expanded, 72px collapsed. The rail's `width` and the content column's
  `padding-left` animate together with the same curve.
- Icons sit in a fixed 44px column (centred at 36px), so they never move horizontally.
  Labels live in `overflow-hidden` wrappers with `white-space: nowrap`. They fade out
  immediately on collapse and fade in 110ms after expand starts, so text never wraps
  mid-animation.
- Group headings keep their height when collapsed (the text crossfades to a short
  divider), so the active pill's vertical position never jumps.
- The active state is a single pill that glides between items (`translateY`).
  On in-page sections it follows a scroll-spy.
- Collapsed items show a CSS tooltip on hover and keyboard focus.
- Toggle: footer button or ⌘B / Ctrl+B. State is stored in the `bv-sidebar` cookie and
  read on the server, so a collapsed rail renders collapsed on the first paint.
- Under 1024px the rail becomes a drawer (slide plus backdrop) with a focus trap. Escape
  closes it, focus returns to the menu button, and it closes on navigation.

## Theme

Three-way toggle (light, system, dark) stored in the `bv-theme` cookie. An inline boot
script, the first child of `#portal-root`, applies `.dark` before first paint, so there
is no flash. The root's `className` is never changed by React; only the boot script and
`ThemeProvider` touch it.

## Dashboard data

All figures come from `src/lib/portal-metrics.ts` through the caller's RLS-scoped
Supabase client, bucketed in Asia/Singapore time. Contract: `src/lib/portal-metrics-types.ts`.

- **Client:** documents on file (12-month sparkline), uploads this month vs last, open
  requests (overdue flagged), next filing deadline; monthly upload area chart; request
  health; compliance calendar; documents by category.
- **Staff:** active clients, documents on file, open requests, average turnaround;
  firm-wide uploads; request health; needs-attention ranking; 30-day activity (uploads,
  downloads, requests); category mix.
- **Compliance calendar** (`src/lib/compliance-calendar.ts`): ECI (FYE + 3 months), AGM
  (FYE + 6), Annual Return (FYE + 7), Form C-S/C (30 Nov of the YA) and GST F5 (one month
  after each quarter). Every client is treated as a 31 December FYE (owner's decision,
  October 2026); the calendar card says so. A per-client FYE field is a later database change.

## Build sequence

1. Tokens: CSS variables (light and dark) → Tailwind semantic colours, shadows, easing.
2. Motion primitives: `useInView`, `useTween`, `useAnimatedValue`, `useReducedMotion`,
   `useElementWidth`.
3. Chart primitives: scales and paths, then AreaChart, StackedColumnChart, BarList,
   StatusBar, Sparkline, AnimatedNumber, each with tooltip,
   keyboard reading and a screen-reader table.
4. Metrics contract → server metrics layer (Codex) → compliance calendar (Codex).
5. Shell: icons, UI recipes, StatTile, ThemeProvider and boot script, Sidebar,
   DashboardShell (rail, drawer, top bar), portal layout.
6. Pages: client dashboard, staff overview, client detail, audit trail, login, auth
   callback.
7. Public: hide marketing chrome on app routes; hero CSS entrance; count-up metrics;
   reduced-motion support in ScrollReveal.
8. Verify: typecheck, lint, build, E2E, then visual passes in light and dark, collapsed
   and expanded, desktop and mobile.

## Adding a page

Wrap blocks in `<Enter delay={n}>`, use `Card` for every panel, put figures in
`StatTile`, and make every chart accept data from the metrics layer, never from component
state. Do not use a `heading` whose text contains another page's heading (Playwright
matches heading names by substring).
