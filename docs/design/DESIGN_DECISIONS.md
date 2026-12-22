# Design decisions

Initial record, 22 December 2026. These entries describe design intent. See [user experience](USER_EXPERIENCE.md) for what exists in code.

| ID | Status | Choice and reason |
| --- | --- | --- |
| D01 | Goal | Serve recruiters and explorers from the same portfolio. Sequential reading supports quick evaluation while free exploration conveys personality. Keep professional information accessible without play. |
| D02 | Goal | Use an island as the exploration hub. Borrow the pleasure of choosing destinations from Club Penguin and develop an original world suited to Yash’s work. |
| D03 | Goal | Keep long sections scrollable. Viewport transitions may signal a change of place only when they leave visitors in control. |
| D04 | Goal | Separate world, interface and content so that unrelated games, technical material and original footage remain legible together. |
| D05 | Preferred | Use Yash’s sketch for composition, rhythm and shape. Cel shading and restrained graphics offer a reproducible way to carry its personality across rooms. Reassess after a small-scale study. |
| D06 | Exploratory | Try the [earthy palette](ART_DIRECTION.md) for a calmer visual hierarchy. Evaluate contrast and compatibility with real media before fixing colours. The palette leaves architecture open. |
| D07 | Optional | Keep the Park, character activities and playable cabinets independent of the essential journeys. Their value is in discovery. |
| D08 | Trial | Turn each sketch mark into one landmark and enlarge the same mark in its interior. The silhouette identifies a place before its label does. Implements D05 on `island-art-rework`. |
| D09 | Trial | Use the earthy palette throughout, with light and shade steps and ochre as the one added accent. Applies D06 to real pages. |
| D10 | Confirmed by Yash | No Japanese-themed imagery. The palette is a colour preference only. |
| D11 | Trial | Replace the homepage photograph with the island map and link the island from the navigation. The photograph remains in `public/img/melong.JPG`. |
| D12 | Confirmed by Yash | Draw the map in the style of [reference 05](../portfolio-reference-images/05-cel-shaded-media-integration.png): dark broken rock, ragged turf, clustered foliage, timber and stone buildings, a horizon. A first version with geometric shapes was rejected as too cartoony. Architectural buildings now carry the sketch marks as details, which narrows D08. |
| D13 | Confirmed by Yash | Blue joins the palette for water, interface and night. Green is kept to plants, because the earlier version was too green. Revises D09. |
| D14 | Confirmed by Yash | Give every building and room its own palette and mood, joined by a shared drawing style. The sea, sky, land and vegetation colours are approved and stay as they are. Narrows D13, whose green rule now applies to the landscape only. |

## Open questions

- Should the conventional homepage remain the primary entrance, link prominently to the island or eventually share an entrance with it?
- How early should skills, CV and contact appear in Presentation? Can a first-time visitor find them without knowing what House contains?
- Should Studio continue showing all professional work, highlight a subset or also include featured work from other categories?
- Which current room names, layouts and optional stops best explain their contents? Would a Park add enough beyond House to justify a separate destination?

When revising a decision, include the date, status, reason, affected experience and any earlier ID it supersedes. Keep the previous rationale visible so future contributors can understand what changed.
