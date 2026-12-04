---
name: liquid-glass
description: Design and implement accessible, responsive web interfaces inspired by Apple's Liquid Glass, especially translucent navigation, tabs, and floating controls.
---

# Liquid Glass UI

Use this skill when a user asks for Liquid Glass-inspired web styling: translucent navigation, floating tab bars, sliding indicators, frosted surfaces, or subtle refraction. Treat Liquid Glass as a visual direction, not a requirement to imitate a specific platform component exactly.

## Workflow

1. Inspect the existing app and identify its framework, styling system, design tokens, and interaction patterns. Follow them; do not introduce a new UI library or animation dependency for a small effect.
2. Clarify the component's role before choosing semantics: is it navigation between destinations, tabs that switch panels, or a set of actions?
3. Implement the smallest cohesive change. Keep glass decoration separate from labels and controls so content remains crisp and interactive.
4. Verify narrow and wide layouts, light and dark themes where supported, keyboard and focus behavior, reduced motion, and the project's relevant checks.

## Visual construction

- Build depth from restrained layers: a translucent tinted surface, backdrop blur/saturation, a fine edge highlight, and a soft shadow. Tune values against the actual page background rather than relying on one fixed recipe.
- Keep blur and decorative gradients on a background pseudo-element or sibling behind the content. Use `pointer-events: none` on decorative layers; do not let them block clicks or focus.
- Use a more opaque surface when the backdrop is busy or contrast is uncertain. Avoid stacking multiple large blurred surfaces, which can muddy the page and cost rendering time.
- Provide a solid, legible fallback when backdrop filters are unsupported. For example:

  ```css
  .glass-surface {
    background: rgb(245 245 250 / 94%);
  }

  @supports (backdrop-filter: blur(1px)) {
    .glass-surface {
      background: rgb(245 245 250 / 68%);
      backdrop-filter: blur(20px) saturate(160%);
    }
  }

  @media (prefers-color-scheme: dark) {
    .glass-surface {
      background: rgb(28 28 32 / 96%);
    }

    @supports (backdrop-filter: blur(1px)) {
      .glass-surface {
        background: rgb(28 28 32 / 72%);
      }
    }
  }
  ```

- Prefer the project's theme tokens over hard-coded colors when available. Ensure text and icons remain readable over changing content behind the surface; a blur alone does not guarantee contrast.
- Use subtle borders and highlights to suggest thickness. Avoid bright outlines, excessive shadows, or strong gradients that compete with the content.

## Semantics and interaction

- Use `<nav>` with ordinary links for navigation to destinations. Use `aria-current="page"` for the current destination.
- Use the tab pattern (`role="tablist"`, `role="tab"`, `role="tabpanel"`) only when controls switch associated panels in the same view. Implement the expected keyboard behavior, including arrow-key movement, and keep `aria-selected`, focus, and panel visibility in sync.
- Use native buttons for actions. Give icon-only controls an accessible name, a visible focus indicator, and a practical touch target.
- Place the active pill behind tab content and mark it decorative. Keep each label/icon above it in the stacking order. Do not rely on color or the pill alone to communicate selection.
- Preserve the host application's responsive layout, safe-area spacing, and existing navigation behavior.

## Motion and performance

- Animate the indicator with `transform` and, where useful, `opacity`; avoid animating layout properties such as `left`, `width`, or `height`.
- Use a restrained spring-like easing only when it fits the existing motion language. Avoid exaggerated bounce for persistent navigation.
- Respect `prefers-reduced-motion`: remove overshoot and nonessential movement, using a short fade or no transition instead.
- Keep expensive effects static where possible. Avoid applying blur or SVG displacement filters to large, frequently changing regions.
- Treat SVG refraction (`feTurbulence` / `feDisplacementMap`) as an optional enhancement only when explicitly useful. Keep it subtle, test browser support and rendering cost, and never distort text or controls.

## Framework guidance

- Adapt to the repository's existing stack: React, vanilla HTML/CSS, Tailwind, or Laravel Blade when present. Do not default to React or Tailwind if the project uses something else.
- In React, render labels and icons as normal framework content; never build tab UI by injecting raw HTML strings.
- With Tailwind, reuse existing theme tokens and utilities; use a small CSS rule for unsupported effects or complex pseudo-elements rather than forcing an unreadable utility chain.
- Keep component state, selected-tab behavior, and keyboard handling consistent with the app's established patterns.

## Pitfalls to avoid

- Do not use tab roles for ordinary links or actions.
- Do not place `filter`, `backdrop-filter`, or displacement effects on the same layer as text; these can blur or distort content and create unwanted stacking contexts.
- Do not assume translucency is accessible because it looks readable on one screenshot. Check contrast against varied backdrops and strengthen the tint or use an opaque surface when needed.
- Do not ship motion without a reduced-motion alternative or a blur effect without a usable fallback.
