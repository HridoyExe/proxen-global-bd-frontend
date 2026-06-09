# Product

## Register

product

## Users
International apparel brands, clothing/garment importers, fashion merchandisers, and retail buyers searching for high-quality fabrics and manufacturing sourcing. Also, internal team members managing the catalog, categories, and products.

## Product Purpose
A premium B2B clothing sourcing, import-export catalog, and admin management system. It showcases Proxen Global BD's garment products, categories, and capabilities with a premium, tactile interface, and offers admins a fast, responsive panel to manage the taxonomies and catalog.

## Brand Personality
- **Editorial & Restrained**: Elegant, magazine-like typography (Clash Display, Satoshi, General Sans) and strict spacing.
- **Industrial-Chic**: Saturated dark mode with precise, ultra-fine borders (rgba white 8%), and textured surfaces.
- **Craft-Centered**: High-end details, responsive interactions, and organic tactile aesthetics (subtle animated noise).

## Anti-references
- **Generic SaaS-cream**: The over-saturated beige/sand/linen body backgrounds, which look like typical AI templates.
- **Ghost Cards**: Cards with both a 1px border and a large soft shadow (radius ≥ 16px).
- **Text Gradient/Neon Slop**: Multicolored gradient clip-path texts and glowing neon backgrounds.
- **Eyebrows on Everything**: Tiny uppercase wide-tracked kicks ("ABOUT", "PROCESS") above every single heading by default.
- **Sketchy SVGs**: Hand-drawn, loose-doodle illustrations that look amateurish.

## Design Principles
1. **Interactive Responsiveness (Emil Principle)**: Buttons, cards, and modal triggers must feel responsive to touch/click by applying subtle scaling (`scale(0.97)`) on `:active`.
2. **Textured Contrast**: Surfaces use high contrast with organic details (like an animated noise grain background layer) and dark-mode gradients that feel alive.
3. **Structured Layouts over Cards**: Avoid grouping everything in repeated cards. Use structural fine-border grids and clean row layouts.
4. **Asymmetric and Precise Motion**: Enter animations use custom `ease-out` curves (e.g. `cubic-bezier(0.23, 1, 0.32, 1)`) and finish in under 300ms. Keep exit animations even faster.

## Accessibility & Inclusion
- Contrast ratio ≥ 4.5:1 for body and placeholder texts.
- Gate hover animations behind `@media (hover: hover) and (pointer: fine)` to avoid touch device sticky hovers.
- Support `prefers-reduced-motion` by disabling translation motions and preserving simple opacity fades.
