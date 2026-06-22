---
name: Samadhan AI Design System
colors:
  surface: '#fbf9f6'
  surface-dim: '#dbdad7'
  surface-bright: '#fbf9f6'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f3f0'
  surface-container: '#efeeeb'
  surface-container-high: '#eae8e5'
  surface-container-highest: '#e4e2df'
  on-surface: '#1b1c1a'
  on-surface-variant: '#534434'
  inverse-surface: '#30312f'
  inverse-on-surface: '#f2f0ed'
  outline: '#867462'
  outline-variant: '#d9c3ae'
  surface-tint: '#885200'
  primary: '#885200'
  on-primary: '#ffffff'
  primary-container: '#e8900a'
  on-primary-container: '#563200'
  inverse-primary: '#ffb868'
  secondary: '#5f5e5e'
  on-secondary: '#ffffff'
  secondary-container: '#e2dfde'
  on-secondary-container: '#636262'
  tertiary: '#5e5e5e'
  on-tertiary: '#ffffff'
  tertiary-container: '#a5a4a4'
  on-tertiary-container: '#3a3a3a'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffddbb'
  primary-fixed-dim: '#ffb868'
  on-primary-fixed: '#2b1700'
  on-primary-fixed-variant: '#673d00'
  secondary-fixed: '#e5e2e1'
  secondary-fixed-dim: '#c8c6c5'
  on-secondary-fixed: '#1c1b1b'
  on-secondary-fixed-variant: '#474746'
  tertiary-fixed: '#e4e2e2'
  tertiary-fixed-dim: '#c7c6c6'
  on-tertiary-fixed: '#1b1c1c'
  on-tertiary-fixed-variant: '#464747'
  background: '#fbf9f6'
  on-background: '#1b1c1a'
  surface-variant: '#e4e2df'
typography:
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: -0.01em
  body-base:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
  mono-id:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  gutter: 16px
  margin-desktop: 24px
  container-max: 1440px
  stack-xs: 4px
  stack-sm: 8px
  stack-md: 16px
---

## Brand & Style
The design system is engineered for high-stakes municipal operations, prioritizing clarity, speed of information retrieval, and institutional trust. It targets government officials and administrative staff who manage high volumes of citizen grievances. 

The aesthetic is **Functional Minimalism**, heavily influenced by modern developer tools (Vercel/Linear). It avoids decorative flourishes in favor of a "system-first" approach. The personality is professional, vigilant, and warm—achieved through the juxtaposition of sharp, geometric layouts with a sophisticated stone-and-amber palette. The goal is to make dense data feel manageable rather than overwhelming.

## Colors
The palette is rooted in a warm, "Stone White" background to reduce eye strain during long operational shifts. 

- **Primary Accent:** Saffron (#E8900A) is used sparingly for active states, primary call-to-actions, and unique ID identifiers to ensure critical paths are instantly visible.
- **Surface & Borders:** We use a pure white surface against the stone background, separated by a low-contrast warm grey border (#E2DDD8) rather than shadows.
- **Semantic Statuses:** Each status uses a high-lightness, low-saturation tint background with a corresponding high-contrast text color (e.g., Amber text on Amber tint) for rapid status categorization in dense lists.

## Typography
This design system utilizes **Inter** exclusively to leverage its exceptional legibility in data-heavy environments. 

- **Density:** We favor smaller font sizes (13px-14px) for body text to maximize the amount of information visible on a single screen without scrolling.
- **Hierarchy:** We use weight (SemiBold/600) and letter spacing rather than significant size increases to differentiate headers.
- **IDs:** Complaint IDs and ticket numbers should use the `mono-id` style to distinguish them as actionable system entities.

## Layout & Spacing
The system follows a strict 4px grid. It employs a **Fixed Grid** philosophy for dashboard views to maintain control over information density.

- **Dashboard Layout:** A fixed-width left navigation (240px) with a fluid content area that has a max-width cap of 1440px. 
- **Density:** Gutters are kept tight (16px) to keep related data points visually grouped.
- **Reflow:** On tablet, the sidebar collapses into an icon-only rail. On mobile, the layout transitions to a single-column stack with 16px horizontal margins.

## Elevation & Depth
In alignment with the "Linear-inspired" aesthetic, depth is communicated through **Tonal Layering** and **Low-contrast Outlines** rather than traditional shadows.

- **Layers:** The base layer is #F7F5F2. Cards and primary containers are #FFFFFF.
- **Borders:** All containers must have a 1px solid border using #E2DDD8.
- **Interaction:** Hover states are indicated by a subtle background shift to #FAFAFA or a border color change to the primary accent, never by an increase in shadow depth. 
- **Modals:** Only global modals use a soft, 8% black ambient shadow to separate the dialog from the background wash.

## Shapes
The shape language is "Soft-Sharp." We use a consistent **4px or 6px radius** for all interactive elements and containers. This provides a professional, geometric feel that avoids the "playfulness" of highly rounded bubbles.

- **Buttons/Inputs:** 4px radius.
- **Cards/Modals:** 6px radius.
- **Status Pills:** 4px radius (not pill-shaped).

## Components
- **Buttons:** Primary buttons use a solid #E8900A background with white text. Secondary buttons use a white background with #E2DDD8 borders. Transitions should be instant (no-ease).
- **Status Chips:** Rectangular with a 4px radius. Use the color tints defined in the palette. Text should be uppercase, 11px, Bold.
- **Input Fields:** 1px border (#E2DDD8), 4px radius. On focus, the border changes to #E8900A with a 0px offset focus ring.
- **Data Tables:** Minimalist. No vertical lines. Horizontal lines use 1px #E2DDD8. Row hover should use a subtle #F9FAFB tint.
- **Icons:** Use **Lucide** (2px stroke width). Icons should always be the same color as the text they accompany, except when used as status indicators.
- **Complaint Cards:** Use a vertical accent bar (3px wide) on the left edge of the card to denote the priority or status color.