# 77X design system

| Role | Dark | Light |
| --- | --- | --- |
| Hero background | Deep Black `#080A0D` | Ice `#F5F7FA` |
| Asset surface | Obsidian `#0D1117` | Porcelain `#FCFDFE` |
| Raised panel | Graphite `#161B22` | Pale Steel `#E7EEF4` |
| Main ink | White `#F0F6FC` | Carbon `#151F29` |
| Body ink | Silver `#C9D1D9` | Slate `#273A49` |
| Accent | Neural Blue `#8BAABF` | Deep Blue `#365E78` |
| Secondary labels | Cool Silver `#A0AFBE` | Steel Ink `#4B6477` |
| Construction line | Muted Steel `#657786` | Steel `#6E8597` |
| Panel outline | `#2C3D4B` | `#CAD7E1` |
| KALLIPOLIS accent | `#D2B578` | `#755314` |

The SVG type stack uses system sans for names, titles, and explanations. Monospace is reserved for version numbers, metadata, and timeline labels. The desktop hero name is 58 units, figure titles are 25, and main graph labels are 20. Supporting labels can be smaller because figure meaning also appears in text below the image or in its description. GitHub controls the type and spacing of adjacent Markdown.

Most figures use a 720-unit view box, 22–35 unit inner margins, 8–16 unit radii, and one- or two-unit strokes. Solid arrows carry model inputs, actions, or outputs. Where diagrams show optional feedback, dashed arrows carry that relationship. The hero uses a quiet diagonal gradient within its geometry panel. The narrower 420-unit hero applies at viewports of 540 px or less and gives more room to name and focus text at GitHub's mobile content width.

## Hero concepts

| Concept | Visual structure | Tradeoff |
| --- | --- | --- |
| Layered planes | Three stacked axial planes with interconnected nodes | Strong match for software architecture. The horizontal layer rhythm leaves room for the name and the motto. |
| Concentric paths | Three orbital rings with a discrete connected path | A clear center, with a weaker association to rebuilding in layers. |
| Matrix | A repeated lattice with a stepped activation path | Easy to recognize at thumbnail scale. The square grid competes with the editorial alignment of the text. |

The selected hero uses layered planes. Its artwork and the project-card motifs are abstract illustrations. Scientific figures use labeled relationships and explicit arrows. The KALLIPOLIS card and cover use its official icon and a restrained gold accent. The remaining cards use geometric illustrations. The static treatment prioritizes reading on GitHub and removes dependence on timing or theme-specific animation support. [KALLIPOLIS official icon](https://kallipolis.klps.workers.dev/assets/brand/20261116/icon-192.webp)

The hero places artificial intelligence beneath the name and version. The horizons figure presents a map of interests without causal arrows. The closing mark frames the words of the final signature.

Generate the three concepts and the 294 px mobile comparison locally with `node scripts/build.mjs --preview`.
