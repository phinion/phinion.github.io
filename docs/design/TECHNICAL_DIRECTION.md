# Technical direction

## Implemented architecture

The repository contains older root-level HTML pages and an Astro application in [astro-site](../../astro-site/). The [Pages workflow](../../.github/workflows/astro.yml) builds the Astro directory on pushes to `master` or manual dispatch and uploads `astro-site/dist`. A feature branch snapshot can differ from production.

The [root README](../../README.md) is brief and the [application README](../../astro-site/README.md) contains starter guidance. Consult [AGENTS.md](../../astro-site/AGENTS.md) for local conventions. The [package manifest](../../astro-site/package.json) declares Astro `^7.4.8` and Node `>=22.23.4`. CI uses Node 24 and npm. For future application verification run `npm ci` and `npm run build` from `astro-site/`. Follow the background server instructions for interactive review.

### Source map

Paths below are relative to [astro-site/src](../../astro-site/src/).

| Area | Source and responsibility |
| --- | --- |
| Conventional site | `layouts/BaseLayout.astro` uses `Navbar`, `Footer` and `/css/style.css`. The pages include home, about, contact, project and blog indexes and their respective `[id].astro` detail routes. |
| Island page | [pages/island.astro](../../astro-site/src/pages/island.astro) owns its HTML document, place coordinates, chapter order, optional stops, summaries, welcome, phone and controls. |
| Map | `island/Landscape.astro` and `Building.astro` render illustrated scenery and destinations. `island/artwork.js` draws all scenery and buildings at build time. Still scenery is served as `/island-ground/wide.svg` or `tall.svg`; waterfalls, clouds, creature and boat are separate animated layers. The world is 1600 × 1060, or 1000 × 1620 in windows that are taller than wide. `camera.ts` controls map transforms. |
| Map data | On `island-art-rework`, `island/places.ts` holds both layouts: landmark coordinates, falls, clouds and walking routes. Keep each route on its drawn path when moving either. `Walker.astro` draws and moves the figure. `components/MiniIsland.astro` shows `/island-map.svg`, the same artwork as one picture, on the homepage. |
| Palette | `styles/palette.css` is imported by both the island and `BaseLayout.astro`. `/css/style.css` maps it to page roles. `interiors.css` and `arcade.css` map each place's family to room tokens such as `--room`, `--wall`, `--floor` and `--glow`. |
| Rooms | `Interior.astro` uses `Backdrop`, `Furniture` and `Door`. `rooms.js` draws the walls, floors and plants at build time using the room tokens. `Arcade.astro` uses `Decor`, `Cabinet` and `Door`. `Profile.astro` contains the island biography and career details. |
| Island styles | `island.css`, `welcome.css`, `tour.css`, `phone.css`, `interiors.css` and `arcade.css` cover the map, modes and interiors. Inline SVG and component styles also contain colour choices. |
| Static files | [public/img](../../astro-site/public/img/) contains portraits, project images and logos. The CV is `public/files/Yash-Vishwanath-CV.pdf`. Preserve exact filename case, including `.JPG`. |

### Shared content

[content.config.ts](../../astro-site/src/content.config.ts) defines Markdown collections under `content/projects/` and `content/blog/`. The reviewed tree has 16 projects and two non-draft devlogs. Posts can reference a project. The homepage takes up to three featured projects alphabetically and up to three recent published posts.

[island/portfolio.ts](../../astro-site/src/island/portfolio.ts) orders projects by descending date. Studio, Arcade and University use the professional, personal and university categories respectively. Laboratory independently selects the software type, so totals overlap. Library filters out drafts and orders by publication date. House uses fixed entries. Island email and CV links come from this module.

All three professional projects currently carry the featured flag — A Part of Me, Ashborn and Littoral Commander. Changing that flag alone changes homepage eligibility without changing Studio membership.

**Media support differs by surface.** Conventional cards use `ProjectCard`. Project pages support `ProjectMediaGallery`, `YouTubeEmbed` and optional `UnityWebGLPlayer`. Island `Details.astro` prepares templates from rendered Markdown, merging image and YouTube fields with the media list while avoiding duplicates. It has no WebGL player. No reviewed project sets `webgl`.

### Navigation and state

- [navigation.ts](../../astro-site/src/island/navigation.ts) keeps one mounted copy of each scene. It matches `data-open` controls to `data-scene` rooms, handles focus and synchronises location hashes. Examples include `/island/#studio` and `/island/#studio/ashborn`.
- Ordinary Presentation room steps replace history entries. Interactive destination choices push entries. Detail navigation can return through browser history. The hash does not encode mode. Initial loads use Presentation except for University.
- `gestures.ts` handles wheel bursts, boundary swipes and keys. The document body is locked, so the chapter’s own scrolling and nested scroll areas are essential. `transitions.ts` and `motion.ts` coordinate the entrance, flip, slide and iris effects. The camera and transitions consult reduced-motion preferences.
- `panels.ts` opens native dialogs, copies detail content into the active dialog and clears it on navigation to stop embedded video. Room preparation has an asset timeout. The initial reveal also has a fallback timer. Island controls depend on client-side JavaScript.

## Proposed engineering approach

Keep the shared Markdown records as the source for both experiences. Before changing a project field, compare the card, standalone page and island dialog. Check profile and contact edits on both surfaces because some information is maintained separately.

Try the new illustration style in one room before changing shared styles or replacing the renderer. Preserve semantic controls and stable destination IDs when revising artwork. For a new room, review the title and data mapping, map and phone, tour membership, room markup, detail lookup and URL behaviour together.

After future changes, build the site and run the [visitor checks](USER_EXPERIENCE.md). Include direct hash loads, reload, browser Back and Forward, and a narrow screen. Verify conventional project links independently of island navigation.
