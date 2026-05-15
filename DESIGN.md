# Design Brief: White Eagle Hall

## Direction & Tone
Professional music venue website with dark, moody, editorial aesthetic. Intimate nightlife energy modeled after upscale concert halls. Sophisticated typography-forward design with generous negative space.

## Palette
| Token | OKLCH | Purpose |
|-------|-------|----------|
| Background | 0.12 0 0 | Deep charcoal near-black |
| Foreground | 0.94 0.01 241 | Warm off-white |
| Card | 0.16 0.008 280 | Elevated surfaces |
| Primary/Accent | 0.62 0.18 45 | Warm gold/amber highlights |
| Muted | 0.22 0.004 180 | Subtle neutral shadows |
| Destructive | 0.65 0.19 22 | Red for refunds/alerts |

## Typography
| Role | Font | Use |
|------|------|-----|
| Display | Fraunces (400–900) | Page titles, event names, hero text |
| Body | Lora (400–700) | Event details, descriptions, editorial content |
| Mono | GeistMono (400–700) | Ticket codes, pricing, admin tables |

## Elevation & Depth
- `shadow-card`: Event cards with 8px blur, 0.2 opacity (editorial depth)
- `shadow-elevated`: Modals with 12px blur, 0.25 opacity (strong hierarchy)
- Border: Subtle 0.25 lightness grey for edges and dividers

## Structural Zones
| Zone | Treatment |
|------|----------|
| Header | Dark card (0.16) with Fraunces branding |
| Event Grid | Editorial 3-col (lg) / 1-col (sm) layout |
| Event Cards | 0.16 bg, gold left border accent, shadow-card |
| Ticket Flow | Popover overlays (0.2 bg), elevated shadows |
| Admin Panel | Sidebar (0.16) with gold hover, main dark (0.12) |
| Footer | Dark with muted text, subtle border-t |

## Spacing & Rhythm
- Card gap: `gap-6` (lg) / `gap-4` (sm) for breathing room
- Card padding: `p-6` titles, `p-4` details
- Button height: `h-10` or `h-11`
- Baseline: 4px rhythm, 4/8/12/16/24/32 breakpoints

## Component Patterns
- Buttons: Gold bg, dark text, minimal radius, hover +10% lightness
- Event card: Fraunces title (700), Lora details (400), gold left bar
- Forms: Subtle input borders (0.25 grey), gold focus ring
- Modals: Popover (0.2 bg), shadow-elevated, Fraunces headers
- Admin table: Monospace for codes, gold active rows, muted borders

## Motion
- Default: `transition-smooth` (0.3s cubic-bezier)
- Hover: Elevation increase, color shift on primary
- Focus: Gold ring (0.62 0.18 45), 2px width
- No bouncy animations; all motion intentional

## Signature Detail
4px gold left accent bar on event cards (visual identity). Monospace ticket codes with QR displays (functional beauty). Generous padding throughout (venue prestige).

## Constraints
- No rounded corners except input radius (sm/md)
- No gradients; solid colors only
- Min 14px text size
- All colors via semantic tokens (no hardcoded hex)
- Dark mode enforced; no light toggle
