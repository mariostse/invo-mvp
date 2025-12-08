# Typography & Design System Report
## Invoice MVP Product

---

## 📝 TYPOGRAPHY

### Primary Font Families

#### 1. **Satoshi** (Headings)
- **Source**: Google Fonts
- **Weights Available**: 300, 400, 500, 600, 700, 800, 900
- **Usage**: All headings (h1, h2, h3) and heading utility classes
- **Fallback Stack**: 
  - `'Satoshi', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`

#### 2. **Manrope** (Body Text)
- **Source**: Google Fonts
- **Weights Available**: 200, 300, 400, 500, 600, 700, 800
- **Usage**: Body text, UI elements, buttons, labels, inputs
- **Fallback Stack**: 
  - `'Manrope', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`

#### 3. **JetBrains Mono** (Monospace)
- **Usage**: Code blocks, technical content
- **Fallback Stack**: 
  - `'JetBrains Mono', 'Fira Code', Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace`

### Typography Scale

#### Heading Styles

**H1 / .text-h1**
- Font Family: Satoshi
- Font Weight: 700 (Bold)
- Font Size: 32px (2rem)
- Line Height: 1.2
- Letter Spacing: -0.02em
- Mobile: `clamp(24px, 5vw, 32px)`

**H2 / .text-h2**
- Font Family: Satoshi
- Font Weight: 600 (Semi-bold)
- Font Size: 24px (1.5rem)
- Line Height: 1.3
- Letter Spacing: -0.01em
- Mobile: `clamp(20px, 4vw, 24px)`

**H3 / .text-h3**
- Font Family: Satoshi
- Font Weight: 600 (Semi-bold)
- Font Size: 20px (1.25rem)
- Line Height: 1.4

#### Body Text Styles

**Body / .text-body**
- Font Family: Manrope
- Font Weight: 400 (Regular)
- Font Size: 14px (0.875rem)
- Line Height: 1.5
- Mobile: `clamp(14px, 2.5vw, 16px)`

**UI Text / .text-ui**
- Font Family: Manrope
- Font Weight: 500 (Medium)
- Font Size: 13px (0.8125rem)
- Line Height: 1.4

**Paragraph (p)**
- Font Size: 0.875rem (14px)
- Font Weight: 400
- Line Height: 1.6

**Label**
- Font Size: 0.75rem (12px)
- Font Weight: 600
- Line Height: 1.5

**Button**
- Font Size: 0.75rem (12px)
- Font Weight: 600
- Line Height: 1.5

**Input/Textarea/Select**
- Font Size: 0.75rem (12px)
- Font Weight: 500
- Line Height: 1.5

### Custom Font Size Scale (Tailwind)

| Size | Value | Line Height |
|------|-------|-------------|
| xs | 0.625rem (10px) | 0.875rem |
| sm | 0.75rem (12px) | 1rem |
| base | 0.875rem (14px) | 1.25rem |
| lg | 1rem (16px) | 1.5rem |
| xl | 1.125rem (18px) | 1.75rem |
| 2xl | 1.375rem (22px) | 1.75rem |
| 3xl | 1.625rem (26px) | 2rem |
| 4xl | 1.875rem (30px) | 2.25rem |
| 5xl | 2.25rem (36px) | 1 |
| 6xl | 2.75rem (44px) | 1 |
| 7xl | 3.25rem (52px) | 1 |
| 8xl | 4rem (64px) | 1 |
| 9xl | 5rem (80px) | 1 |

### Line Height Scale

- **tight**: 1.25
- **snug**: 1.375
- **normal**: 1.5
- **relaxed**: 1.625
- **loose**: 2

### Invoice-Specific Fonts

For PDF/Invoice generation, users can select from:
- **Inter** (Default - Modern & Clean)
- **Roboto** (Professional)
- **Open Sans** (Friendly)
- **Playfair Display** (Elegant)
- **Georgia** (Classic)

---

## 🎨 COLOR SYSTEM

### Dark Theme (Default)

#### Core Colors

**Background**
- `--background`: `#212B45` (Solid dark blue-grey)
- `--bg-secondary`: `#14344B` (Secondary background)
- `--bg-tertiary`: `#212B45` (Tertiary background)
- `--bg-hover`: `rgba(8, 15, 23, 0.9)` (Hover state)

**Foreground**
- `--foreground`: `#F3F3F3` (Main text color)
- `--muted-foreground`: `#9CA3AF` (Secondary text)

**Card**
- `--card`: `rgba(8, 15, 23, 0.95)` (Dark gray with transparency)
- `--card-foreground`: `#F3F3F3`

**Popover**
- `--popover`: `#0E141B`
- `--popover-foreground`: `#F3F3F3`

#### Brand Colors

**Primary**
- `--primary`: `#edff00` (Bright lime yellow/chartreuse)
- `--primary-foreground`: `#0E141B` (Dark text on primary)

**Secondary**
- `--secondary`: `rgba(8, 15, 23, 1)` (Solid grey fill)
- `--secondary-foreground`: `#F3F3F3`

**Accent**
- `--accent`: `#c1f17e` (Light green)
- `--accent-foreground`: `#0E141B`

**Muted**
- `--muted`: `rgba(8, 15, 23, 0.6)` (Transparent grey)
- `--muted-foreground`: `#9CA3AF`

#### Status Colors

- `--destructive`: `#e14526` (Red - errors, delete actions)
- `--destructive-foreground`: `#ffffff`
- `--success`: `#0dc44a` (Green - success states)
- `--warning`: `#e18c26` (Orange - warnings)
- `--info`: `#4a5db8` (Blue - informational)

**Percentage Colors**
- `--percentage-positive`: `#22c55e` (Green)
- `--percentage-negative`: `#ef4444` (Red)

#### Form Elements

- `--input`: `rgba(8, 15, 23, 0.8)` (Input background)
- `--border`: `rgba(243, 243, 243, 0.3)` (Border color)
- `--ring`: `rgba(150, 255, 1, 0.3)` (Focus ring)

#### Navigation

- `--nav-background`: `rgba(8, 15, 23, 0.6)` (Translucent)
- `--nav-foreground`: `#ffffff`
- `--nav-border`: `transparent`
- `--nav-shadow`: `0 8px 32px rgba(0, 0, 0, 0.3)`

#### Border Radius
- `--radius`: `20px` (Standard rounded corners)

---

### Light Theme

#### Core Colors

**Background**
- `--background`: `#ffffff` (Pure white)
- `--bg-secondary`: `#f8f9fa` (Subtle gray)
- `--bg-tertiary`: `#ffffff`
- `--bg-hover`: `#f1f3f4` (Light hover state)

**Foreground**
- `--foreground`: `#1a1a1a` (Dark charcoal text)
- `--muted-foreground`: `#6b7280` (Medium gray)

**Card**
- `--card`: `rgba(107, 114, 128, 0.22)` (Lighter translucent grey)
- `--card-foreground`: `#1a1a1a`

**Popover**
- `--popover`: `rgba(107, 114, 128, 0.22)`
- `--popover-foreground`: `#1a1a1a`

#### Brand Colors

**Primary**
- `--primary`: `#edff00` (Bright lime yellow - same as dark theme)
- `--primary-foreground`: `#1a1a1a`

**Secondary**
- `--secondary`: `#f8f9fa` (Very subtle gray)
- `--secondary-foreground`: `#1a1a1a`

**Accent**
- `--accent`: `#edff00` (Same as primary)
- `--accent-foreground`: `#1a1a1a`

**Muted**
- `--muted`: `#f1f3f4` (Subtle light gray)
- `--muted-foreground`: `#6b7280`

#### Status Colors

- `--destructive`: `#dc2626` (Red)
- `--destructive-foreground`: `#ffffff`
- `--success`: `#edff00` (Lime yellow - changed from green)
- `--warning`: `#f59e0b` (Orange)
- `--info`: `#3b82f6` (Blue)

**Percentage Colors**
- `--percentage-positive`: `#edff00` (Lime yellow)
- `--percentage-negative`: `#dc2626` (Red)

#### Form Elements

- `--input`: `#ffffff` (White input backgrounds)
- `--border`: `#e5e7eb` (Light gray borders)
- `--ring`: `rgba(237, 255, 0, 0.3)` (Lime yellow focus ring)

#### Navigation

- `--nav-background`: `rgba(107, 114, 128, 0.4)` (Darker translucent grey)
- `--nav-foreground`: `#1a1a1a` (Dark text)
- `--nav-border`: `transparent`
- `--nav-shadow`: `0 8px 32px rgba(0, 0, 0, 0.1)`

#### Hover Effects

- `--hover-bg`: `rgba(237, 255, 0, 0.08)` (Subtle lime yellow hover)
- `--hover-border`: `rgba(237, 255, 0, 0.3)` (Lime yellow border on hover)
- `--hover-text`: `#1a1a1a`

---

### Status Color Palette

#### Invoice Status Colors

| Status | Color | Hex Code |
|--------|-------|----------|
| Active | Green | `#10b981` |
| Inactive | Gray | `#6b7280` |
| Archived | Red | `#ef4444` |
| Pending | Orange | `#f59e0b` |
| Draft | Gray | `#6b7280` |
| Sent | Blue | `#3b82f6` |
| Paid | Green | `#10b981` |
| Overdue | Red | `#ef4444` |
| Partial | Orange | `#f59e0b` |
| Cancelled | Gray | `#6b7280` |

---

### Fallback Color Palettes

#### Primary Fallback (Blue Scale)
- 50: `#eff6ff`
- 100: `#dbeafe`
- 200: `#bfdbfe`
- 300: `#93c5fd`
- 400: `#60a5fa`
- 500: `#3b82f6`
- 600: `#2563eb`
- 700: `#1d4ed8`
- 800: `#1e40af`
- 900: `#1e3a8a`
- 950: `#172554`

#### Success Fallback (Green Scale)
- 50: `#f0fdf4`
- 100: `#dcfce7`
- 200: `#bbf7d0`
- 300: `#86efac`
- 400: `#4ade80`
- 500: `#22c55e`
- 600: `#16a34a`
- 700: `#15803d`
- 800: `#166534`
- 900: `#14532d`
- 950: `#052e16`

#### Warning Fallback (Orange Scale)
- 50: `#fffbeb`
- 100: `#fef3c7`
- 200: `#fde68a`
- 300: `#fcd34d`
- 400: `#fbbf24`
- 500: `#f59e0b`
- 600: `#d97706`
- 700: `#b45309`
- 800: `#92400e`
- 900: `#78350f`
- 950: `#451a03`

#### Danger Fallback (Red Scale)
- 50: `#fef2f2`
- 100: `#fee2e2`
- 200: `#fecaca`
- 300: `#fca5a5`
- 400: `#f87171`
- 500: `#ef4444`
- 600: `#dc2626`
- 700: `#b91c1c`
- 800: `#991b1b`
- 900: `#7f1d1d`
- 950: `#450a0a`

#### Neutral Fallback (Gray Scale)
- 50: `#fafafa`
- 100: `#f5f5f5`
- 200: `#e5e5e5`
- 300: `#d4d4d4`
- 400: `#a3a3a3`
- 500: `#737373`
- 600: `#525252`
- 700: `#404040`
- 800: `#262626`
- 900: `#171717`
- 950: `#0a0a0a`

---

### Color Picker Palette

The color picker includes 8 rows of 10 colors each (80 total colors):

1. **Row 1 - Grays**: `#000000` to `#FFFFFF` (10 shades)
2. **Row 2 - Bright Hues**: Red, Orange, Yellow, Green, Cyan, Blue, Purple, Magenta (10 colors)
3. **Row 3 - Light Pastels**: Light versions of bright hues (10 colors)
4. **Row 4 - Soft Tones**: Softer versions (10 colors)
5. **Row 5 - Medium Tones**: Medium intensity (10 colors)
6. **Row 6 - Rich Tones**: Rich, vibrant colors (10 colors)
7. **Row 7 - Dark Tones**: Darker versions (10 colors)
8. **Row 8 - Deep Tones**: Deep, saturated colors (10 colors)

---

## 🎯 DESIGN TOKENS

### Spacing Scale

Custom spacing values:
- `18`: `4.5rem` (72px)
- `88`: `22rem` (352px)
- `128`: `32rem` (512px)
- `144`: `36rem` (576px)

### Border Radius

- Standard: `20px` (--radius)
- Small: `calc(var(--radius) - 4px)` = 16px
- Medium: `20px` (var(--radius))
- Large: `calc(var(--radius) + 4px)` = 24px
- Extra Large: `calc(var(--radius) + 8px)` = 28px
- Custom: `4xl: 2rem`, `5xl: 2.5rem`
- Pill: `9999px` (fully rounded)

### Shadows

**Soft Shadow**
```
0 2px 15px -3px rgba(0, 0, 0, 0.07), 
0 10px 20px -2px rgba(0, 0, 0, 0.04)
```

**Medium Shadow**
```
0 4px 25px -5px rgba(0, 0, 0, 0.1), 
0 10px 10px -5px rgba(0, 0, 0, 0.04)
```

**Large Shadow**
```
0 10px 40px -10px rgba(0, 0, 0, 0.15), 
0 20px 25px -5px rgba(0, 0, 0, 0.1)
```

**Glow Effects**
- Glow: `0 0 20px rgba(59, 130, 246, 0.3)`
- Glow Large: `0 0 40px rgba(59, 130, 246, 0.3)`

**Card Shadow (Dark Theme)**
```
0 6px 12px rgba(0, 0, 0, 0.25), 
0 2px 4px rgba(0, 0, 0, 0.15)
```

**Card Shadow (Light Theme)**
```
0 1px 3px 0 rgba(0, 0, 0, 0.1), 
0 1px 2px 0 rgba(0, 0, 0, 0.06)
```

### Animation Durations

- Fast: `150ms`
- Normal: `300ms`
- Slow: `500ms`
- Very Slow: `800ms`
- Custom: `2000ms`, `3000ms`

### Breakpoints (Responsive)

- xs: `475px`
- sm: `640px`
- md: `768px`
- lg: `1024px`
- xl: `1280px`
- 2xl: `1536px`
- 3xl: `1920px`

### Z-Index Scale

- 60: `60`
- 70: `70`
- 80: `80`
- 90: `90`
- 100: `100`

---

## 🎨 BRAND IDENTITY

### Primary Brand Color
- **Lime Yellow/Chartreuse**: `#edff00`
- Used consistently across both themes
- Represents energy, innovation, and modern design

### Design Philosophy
- **Dark Theme**: Professional, modern, with high contrast for readability
- **Light Theme**: Clean, minimal, Work Louder-inspired aesthetic
- **Typography**: Geometric sans-serif (Satoshi) for headings, humanist sans-serif (Manrope) for body
- **Spacing**: Generous whitespace with 20px border radius for modern, rounded aesthetic

---

## 📱 RESPONSIVE TYPOGRAPHY

### Mobile Adjustments

**Headings**
- H1: `clamp(24px, 5vw, 32px)`
- H2: `clamp(20px, 4vw, 24px)`

**Body Text**
- Body: `clamp(14px, 2.5vw, 16px)`

---

## 🔤 FONT LOADING

Fonts are loaded via Google Fonts:
```css
@import url('https://fonts.googleapis.com/css2?family=Satoshi:wght@300;400;500;600;700;800;900&family=Manrope:wght@200;300;400;500;600;700;800&display=swap');
```

---

## 📊 SUMMARY

### Typography
- **2 Primary Fonts**: Satoshi (headings), Manrope (body)
- **1 Monospace Font**: JetBrains Mono (code)
- **5 Invoice Fonts**: Inter, Roboto, Open Sans, Playfair Display, Georgia
- **13 Font Sizes**: From 10px to 80px
- **5 Line Heights**: From tight (1.25) to loose (2)

### Colors
- **2 Themes**: Dark (default) and Light
- **1 Primary Brand Color**: Lime Yellow (#edff00)
- **5 Status Colors**: Success, Warning, Error, Info, Destructive
- **80 Color Picker Options**: Comprehensive palette for customization
- **10+ Fallback Scales**: Complete color systems for all use cases

### Design System
- **20px Border Radius**: Standard rounded corners
- **4 Shadow Variants**: Soft, Medium, Large, Glow
- **7 Breakpoints**: Responsive design from mobile to 4K
- **5 Animation Durations**: From 150ms to 3000ms

---

*Report generated from codebase analysis*
*Last updated: Based on current codebase state*

