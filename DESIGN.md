# Design System

## Theme

The system supports dark (default) and light themes toggled via class name `.light` on the `<html>` or `<body>` tag.

### Dark Theme Tokens
- **Background**: `#0d0d10` (Deep obsidian)
- **Surface**: `#121217` (Dark slate surface)
- **Surface Card**: `#181820` (Card and modal containers)
- **Primary Text**: `#FFFFFF` (Pure white)
- **Secondary Text**: `#9CA3AF` (Muted gray)
- **Accent**: `#E5E7EB` (Cool white/gray highlight)
- **Border**: `rgba(255, 255, 255, 0.08)` (Fine, translucent divider line)

### Light Theme Tokens
- **Background**: `#FFFFFF` (Pure white)
- **Surface**: `#F8FAFC` (Soft blue-gray surface)
- **Surface Card**: `#FFFFFF` (Pure white card containers)
- **Primary Text**: `#1F2937` (Dark gray)
- **Secondary Text**: `#6B7280` (Muted mid-gray)
- **Accent**: `#111827` (Deep slate)
- **Border**: `#E5E7EB` (Light gray divider line)

## Typography

### Font Families
- **Display**: `'Clash Display'`, sans-serif (used for main headers and branding)
- **Sans/Body**: `'General Sans'`, `'Inter'`, sans-serif (used for readable text and layout)
- **UI Elements**: `'Satoshi'`, sans-serif (used for buttons, links, navigation)
- **Alt Sans**: `'Satoshi'`, sans-serif (used for accent text)

### Rules & Hierarchy
- **Body Line Length**: Cap at `65-75ch` to ensure comfortable reading distance.
- **Letter Spacing**: Display headings use a letter spacing of `tracking-tight` (maximum `-0.04em`) to avoid letters touching.
- **Heading Wrap**: Use `text-wrap: balance` on headings (`h1`-`h3`) and `text-wrap: pretty` on paragraphs to avoid orphan words.

## Textures & Effects

### Animated Noise Grain
A fixed overlay (`.bg-noise-animated`) runs on the GPU using step-based keyframe animations:
```css
.bg-noise-animated {
  position: fixed;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background-image: url("data:image/svg+xml,...");
  opacity: 0.035;
  pointer-events: none;
  animation: grain-animation 8s steps(10) infinite;
}
```

### Cursor Radial Glow
A client-side listener tracks mouse coordinates on desktop, updating a radial gradient overlay dynamically:
```js
background: radial-gradient(
  500px at ${mousePos.x}px ${mousePos.y}px,
  rgba(108, 99, 255, 0.08),
  rgba(0, 245, 212, 0.02) 40%,
  transparent 80%
)
```

### Glassmorphism & Shadows
- **Luxury Glassmorphism**: `backdrop-filter: blur(20px)` with a fine `1px` translucent border.
- **Luxury Shadow**: `box-shadow: 0 20px 40px -10px rgba(0, 0, 0, 0.05)`. Avoid combining high shadow blurs with high solid borders.

## Interaction & Motion

### Buttons & Interactivity
- Interactive elements must apply scale changes on `:active` for tactile feedback:
  ```css
  .button {
    transition: transform 160ms ease-out;
  }
  .button:active {
    transform: scale(0.97);
  }
  ```
- Hover states must be gated for pointer devices:
  ```css
  @media (hover: hover) and (pointer: fine) {
    .element:hover {
      transform: scale(1.02);
    }
  }
  ```

### Easing & Timing
- Enter transitions: Under `300ms` using `cubic-bezier(0.23, 1, 0.32, 1)` (strong ease-out).
- Exit transitions: Snappy, finishing in under `200ms` to avoid blocking UI states.
- List staggers: Delaney delays between `30ms` and `60ms` per item.
