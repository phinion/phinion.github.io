# Art direction

**Preferred direction** — Clean, coloured cel-shaded illustration paired with minimal graphic design. Aim for a playful, mature world whose assets can be drawn consistently across several environments.

The original island (`feat/island-makeover`) used bright turquoise water and a dark, photograph-led conventional site. The `island-art-rework` branch replaces both.

## Start with the drawing

Use [Yash’s original sketch](../portfolio-reference-images/01-original-sketch.webp) as the primary reference. Compare the [supporting visual studies](references/README.md) for ways to carry its rhythm into colour. Leave the island geography open.

- Study the spacing of abstract geometric symbols and organic curves. Try a compact angular Studio silhouette against a sweeping path or tree canopy.
- Use the rhythm of dashed pathways to suggest a connection between places. Keep interactive destinations identifiable even when the dashes are hidden.
- Look for character gestures and playful details that can give a quiet corner personality. Leave open space around a door, label or project title.
- Test each silhouette at map and phone-menu sizes. Use controlled outlines and a small set of flat shadow shapes with consistent lighting. Reserve atmospheric effects for places where they clarify depth.

## Applied on island-art-rework

The metaphor is a sketchbook archipelago. Each mark in the drawing is a place, and the dashed lines are the paths, bridges and stairs between them. Positions are rearranged so the page is not traced as a map. The drawing style follows [reference 05](../portfolio-reference-images/05-cel-shaded-media-integration.png). Buildings are believable timber and stone structures that carry their sketch mark as a detail: a chevron truss, three lamps, a carved petal fan, nested arches, a bean flask and interlocking stone corners.

| Sketch mark | Place | Repeated inside |
| --- | --- | --- |
| Stacked chevrons over a rectangle | Studio | Timber gable window |
| Triangle with three dots | Arcade | Neon triangle with three lamps behind the cabinets |
| Seated figure with petals | House, and the figure of Yash | Round window ringed with petals |
| Egg with nested arcs | Library | Arched shelves of books |
| Bean within a bean | Laboratory | Bean-shaped tank |
| Notched block with a circle | University | Puzzle-piece walls and a round clock |
| Winding form with an eye | Friendly sea creature | |
| Ribbed line | Jetty | |

Each place has its own palette, used on its building, room, door, sign and Presentation background. The drawing holds the set together: dark ink outlines, flat shadow shapes, timber, plank or tiled floors and warm light. Do not carry one room's colours into another.

| Place | Colours | Mood |
| --- | --- | --- |
| Studio | Indigo, amber, timber | Loft at night |
| Arcade | Plum, magenta, cyan | Neon |
| House | Honey, brick red, cream | Sunny morning |
| Library | Bottle green, mahogany, brass | Reading room at golden hour |
| University | Burgundy, sandstone, gold | Lecture hall |
| Laboratory | Mint, white, lime, copper | Bright and strange |

Colours live in `astro-site/src/styles/palette.css`: a family for each place, the five core colours, light and shade steps of each, ochre for lit windows and highlights, blue for water and interface, and separate landscape tones for rock, grass, foliage and timber. On the landscape, keep green to plants. Do not add torii gates, pagodas, blossom or lanterns. The star and lightning bolt in the supporting studies come from the facing notebook page and are not part of the sketch.

## Three visual layers

| Layer | Design responsibility | Example |
| --- | --- | --- |
| World | Establish place through buildings, characters, paths, scenery and decoration. | A Studio wall and desk frame an exhibit. |
| Interface | Make actions and information legible with restrained typography, icons, buttons and clear focus states. | A project title, technology list and close control stay easy to find. |
| Content | Preserve the original work, including gameplay, YouTube footage, screenshots, technical diagrams and prose. | A realistic game capture keeps its original colours, aspect ratio and detail. |

Treat rooms as exhibition spaces. As a review exercise, place a busy gameplay clip and a fine-lined technical diagram in the same frame, one at a time. If either is hard to read, remove competing decoration, increase the margin or quiet the background. Avoid tinting the work to fit the room.

## Exploratory palette

The earthy Japanese-inspired colours are a starting point. The suggested uses below are trials. Check text and control contrast in actual combinations before adopting them.

| Colour | Hex | Possible use |
| --- | --- | --- |
| Warm paper | `#EAE1CE` | Reading surfaces and negative space |
| Muted sage | `#A8B59A` | Distant foliage and quiet planes |
| Deep green | `#385C50` | Shadow shapes and strong accents |
| Terracotta | `#C87549` | A focal object or selected destination |
| Charcoal | `#292F2D` | Type and selective outlines |

The colour inspiration carries no architectural requirement. Torii gates, temples and other traditional Japanese imagery need their own reason to appear.

## Other approaches considered

Stylised painting offers rich environments but may be costly to reproduce across rooms. HD pixel art inspired by Octopath Traveler offers ideas for light and atmosphere while leaving the base rendering style open. Minimal graphic design works especially well for reading and media. Cel shading currently offers the strongest balance of personality, visual quality and repeatable production.
