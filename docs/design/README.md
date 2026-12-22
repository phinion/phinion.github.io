# Yash Vishwanath’s portfolio design guide

Start here when designing or reviewing the portfolio, whether you are working by hand, with Codex, with Claude Code or with another coding agent.

**Two entry points exist today.** The conventional portfolio lives at `/`. The illustrated experience lives at `/island/`. Presentation and Interactive are modes within the island. The relationship between these two routes is still open.

| Question | Read |
| --- | --- |
| Who is the site for and what should it convey? | [Vision](VISION.md) |
| How should the world frame the work? | [Art direction](ART_DIRECTION.md) |
| What can visitors do in each mode? | [User experience](USER_EXPERIENCE.md) |
| Where do routes, data, assets and interactions live? | [Technical direction](TECHNICAL_DIRECTION.md) |
| What could we explore next? | [Roadmap](ROADMAP.md) |
| Which choices are settled and why? | [Design decisions](DESIGN_DECISIONS.md) |
| Where is the original sketch and how should references be used? | [References](references/README.md) |

> **Art rework, 22 December 2026.** The `island-art-rework` branch applies the sketch and palette across the site. See [the applied visual language](ART_DIRECTION.md#applied-on-island-art-rework) and decisions D08 to D14.

## How to use this guide

- **Implemented** describes source reviewed on `feat/island-makeover` at `e99ebac` on 22 December 2026. This snapshot makes no claim about the live deployment or browser testing.
- **Goal** records Yash’s intended experience. **Preferred** identifies a direction that still needs evaluation.
- **Proposed** marks suggestions for future work. **Optional** ideas can be left out entirely. **Open** questions need a decision before they become commitments.

Check the current branch and working tree before editing. Follow [Astro project instructions](../../astro-site/AGENTS.md) for application work. Preserve unrelated changes. This guide supplies context and does not authorise implementation.

When behaviour changes, update the relevant snapshot and its revision. When a design choice changes, record the reason in the decision log and link the affected guide. Keep future ideas out of the implemented inventory.
