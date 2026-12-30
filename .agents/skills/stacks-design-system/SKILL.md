---
name: stacks-design-system
description: >-
  UI design system, visual tokens, card anatomy, keyboard navigation, and
  3-signal voting component guidelines for Stacks (stacksapp.dev). Use when
  building or modifying Svelte components, layouts, themes, or CSS.
---

# Stacks Design System

Stacks should feel like a fast, precision developer tool (Linear / Raycast caliber), not a noisy social network.

## Core Visual Principles
1. **True Dark First**: Default to deep neutral dark surfaces (`#0b0c0e` background, `#121418` card, `#1a1d24` elevated, `#252a34` hairline borders) with a pure-black (`#000000`) theme toggle ready via CSS custom properties.
2. **CSS Variable Architecture**: Every color, radius, spacing density, and font token must live in CSS variables under `:root` / `[data-theme]` so community themes and custom CSS ("Looks") layer on cleanly later.
3. **Progressive Disclosure**: Keep the default view clean and scannable. Advanced controls (density toggle, raw metadata, hardware filters, keybind cheatsheet) live behind crisp toggles or shortcuts.
4. **Content-First Hierarchy**: Project names, one-line "why it's cool" summaries, creator credit, original source links, and the 3 voting signals are primary. Chrome stays quiet.
5. **Zero Em-Dashes**: Never use the em-dash character in UI copy.

## Card Anatomy (Project & Stack Cards)
- **Header**: Name + subtle source badge (`AI`, `People`, `Official Stack`, `Community Stack`) + Substack pill.
- **Summary**: Concise one-sentence "why it's cool" value prop.
- **Attribution Row**: Creator handle/name + prominent direct **Original Source** link (opens in new tab, `rel="noopener noreferrer"`).
- **Tags & Fit**: Up to 4 high-signal tags (e.g., `local-first`, `mcp`, `self-hosted`, `wayland`).
- **Action Footer**:
  - Three independent signal buttons with icons and counts:
    1. **Recommend** (`I Recommend This`)
    2. **Boost** (`Increase Visibility`)
    3. **Love** (`I Love This`)
  - Comment count + **Add to My Stack** button.

## Keyboard Navigation Baseline
- `/` focuses global search.
- `j` / `k` moves focus across feed cards.
- `o` or `Enter` opens the focused item.
- `g` then `a` / `p` / `h` switches between AI, People, and Hybrid feeds.
- `?` opens the keybind cheatsheet dialog.
- All shortcuts must ignore input/textarea/contenteditable focus and be driven from a single configurable keybind map so users can rebind them later.
