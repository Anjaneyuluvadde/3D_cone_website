# CLAUDE.md — Project Rules for VADDE

These rules apply to every file and task in this project. Follow them without exception.

## 1. Beginner-Friendly, Commented Code
- Write clear, readable TypeScript/React code without overly clever shortcuts.
- Add concise, helpful comments explaining **why** a piece of code exists or what a block does, written so a beginner can follow along easily.

## 2. Small, Focused Files
- Keep every file small and focused on a single responsibility (e.g., data definitions in `data/`, 3D scene pieces in separate components, animation hooks separated from layout).
- Split large components or logic blocks into smaller helper modules before they grow hard to read.

## 3. Animation & Performance Rules
- **Only animate `transform` and `opacity`** in CSS transitions and GSAP tweens (avoid animating `top`, `left`, `width`, `height`, `margin`, or `background` layout properties that trigger reflow).
- **Always clean up GSAP with `useGSAP`**: Use `@gsap/react`'s `useGSAP()` hook (with a `scope` ref when appropriate) so all GSAP animations, timelines, and ScrollTriggers are automatically reverted on unmount. Never leave raw uncleaned `gsap.to()` / `ScrollTrigger` instances outside `useGSAP`.
- **Keep particles under 30**: Never render more than 29 floating/3D/DOM particle elements at a time (stay strictly `< 30` total particles) to keep frame rates smooth across devices.

## 4. Accessibility (`prefers-reduced-motion`)
- Always respect `prefers-reduced-motion: reduce`.
- Guard GSAP animations (e.g., via `gsap.matchMedia()` or checking `window.matchMedia('(prefers-reduced-motion: reduce)')`), CSS animations, and continuous 3D motion so users who prefer reduced motion get a static or minimal-motion experience.

## 5. Responsive Design (Mobile Must Never Break)
- Mobile layouts (`< 768px`) must never overflow horizontally, clip text, overlap controls, or break 3D canvas sizing/touch scrolling.
- Test and size typography, spacing, can/canvas containers, and particle bounds for small viewports first.

## 6. Post-Task Reporting
- After **every** completed task, always state:
  1. **Which files changed** (created, modified, or deleted).
  2. **How to test** the changes (exact commands to run and what to check visually or in the console).
