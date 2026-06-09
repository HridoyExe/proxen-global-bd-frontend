# Portability Guide: Using Design Skills in Other Projects

This guide explains how you can copy, configure, and use this AI design engineering setup in **any other web project** so that your AI agents (Cursor, Claude Code, Gemini CLI, etc.) always write high-end, production-grade visual code.

---

## Step 1: Copy the Skills Folder
First, copy the `.agents/` folder from this project to the root of your new project:

```bash
# Example command to copy in Windows PowerShell
Copy-Item -Path "path/to/proxen-bd/.agents" -Destination "path/to/your-new-project/" -Recurse -Force
```

This folder contains the core instruction files (`SKILL.md`) for:
- `emil-design-eng` (Emil Kowalski's UI craftsmanship)
- `impeccable` (Paul Bakaus's design auditor & refiner)
- `design-taste-frontend` (Vibe-adjusted UI guidelines)
- And other specialized aesthetic frameworks.

---

## Step 2: Set Up Agent Rule Files
Copy the `.cursorrules` and `.claudecode.md` files from the root of this project into the root of your new project. 

These files act as system prompts. They tell the AI agents to **read** the guidelines in `.agents/skills/` before attempting to write CSS/Tailwind classes, Framer Motion transitions, or component layouts.

---

## Step 3: Create Project Design Context
Initialize two strategic files at the root of your new project. These files allow the `impeccable` engine to customize its audits and suggestions for your specific project's target register (e.g. whether it is a marketing website or a dashboard).

### 1. `PRODUCT.md` (Strategic Context)
Create `PRODUCT.md` at the project root:
```markdown
# Product

## Register
product  # Use 'brand' for landing pages/portfolios; use 'product' for apps/dashboards

## Users
[Describe who uses the product and what context they are in]

## Product Purpose
[Why this app exists and what it solves]

## Brand Personality
- [Attribute 1]
- [Attribute 2]
- [Attribute 3]

## Anti-references
[List what the UI should explicitly NOT look like (e.g., generic templates)]

## Design Principles
[3-4 strategic principles for the user flow]

## Accessibility & Inclusion
- Contrast ratio ≥ 4.5:1 for body and placeholder texts.
- Gate hover animations behind `@media (hover: hover) and (pointer: fine)`.
```

### 2. `DESIGN.md` (Visual Style Guide)
Create `DESIGN.md` at the project root to map your styling tokens (colors, fonts, radii):
```markdown
# Design System

## Theme
[Document your colors, text sizes, background values, etc.]

## Typography
- Display Font: [Your Display Font]
- Sans Font: [Your Body Font]
```
*Tip: Once you have code or design tokens written, you can auto-generate `DESIGN.md` using:*
```bash
node .agents/skills/impeccable/scripts/context.mjs
```

---

## Step 4: Run Design Audits and Critiques
Inside your new project, you can now run technical design evaluations directly:

1. **Verify Setup Context**:
   ```bash
   node .agents/skills/impeccable/scripts/context.mjs
   ```
2. **Perform a Visual Critique & Heuristic Score**:
   To critique a specific component or page structure:
   ```bash
   node .agents/skills/impeccable/scripts/detect.mjs --json path/to/your/component.jsx
   ```

By following these 4 steps, your AI agent will automatically build clean, polished, and custom-tailored frontends for all your future workspaces!
