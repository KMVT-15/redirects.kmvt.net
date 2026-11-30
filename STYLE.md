# KMVT 15 web design rules

Rules for designing web pages and components for KMVT 15 (Silicon Valley Community Media). They adapt the _2026 KMVT Brand Guide_ for screens. Follow them by default; ask before breaking one.

## Approach

- **Quiet base, bold moments.** Content, navigation, forms and data stay calm: white pages, generous space, little color. Save the brand's expressive moves (see [Bold moments](#bold-moments)) for heroes, section openers and promos, at most one per section.
- **Light only.** There is no dark theme. For emphasis, use a full-width purple or blue section.
- **Color roles:** purple is KMVT's identifying color (logo, header rule, panels, and headings and buttons on white). Blue carries links. Green is an accent.
- **The idea:** the K mark is light shaped by studio barndoors and a prism. Light enters from the left and spreads to the right. Lean on light, color and real community photos, not generic tech imagery.
- **Name:** write it as **KMVT 15**. The full name is Silicon Valley Community Media.

## Brand assets

Brand files live in `~/Desktop/KMVT/Branding`, outside any repo. Copy what a project needs into the project; never link to that folder.

- `2026 KMVT Brand Guide.pdf`: the source of these rules. Check it when something here is unclear.
- `Guide/brand-guide.md`: the same guide as Markdown, with the exact wording and an image of every page in `Guide/pages/`. Read this instead of the PDF.
- `Logos/SVG`, `Logos/PNG`, `Logos/EPS`: every logo in purple, black and white, named `Logo_<variant>_Mono <Color>`. Use SVG on the web, PNG where SVG isn't accepted (e.g. social share images), and EPS for print vendors.
- `Fonts`: desktop OTFs of Brandon Grotesque and Futura PT, for design tools and mockups only. Never serve them from a website (see [Type](#type)).

## Tokens

```css
:root {
  /* Brand: the only three brand colors */
  --color-kmvt-purple: #7a257a;
  --color-kmvt-blue: #5275ba;
  --color-kmvt-green: #009d84;

  /* "Overlapping light": only where two brand shapes overlap */
  --color-overlap-purple-blue: #4e21b8;
  --color-overlap-blue-green: #0090bd;
  --color-overlap-purple-green: #00587f;
  --color-overlap-all: #0050ba;

  /* Neutrals */
  --color-ink: #231f2a; /* body text */
  --color-muted: #6f6a76; /* meta, captions, eyebrows */
  --color-rule: #e2dee7;
  --color-card: #f5f4f2;
  --color-card-border: #e4e1e6;

  /* Light tints: surfaces only, never text */
  --color-tint-purple: #f3eaf3;
  --color-tint-blue: #e9f0f8;
  --color-tint-green: #e6f4f1;

  /* Status: meaning only, never decoration */
  --color-accent-green: #00826d;
  --color-accent-red: #c4332b;
  --color-accent-yellow: #b07d14;
  --color-tint-red: #fceae9;
  --color-tint-yellow: #fbf3db;

  --font-heading:
    "brandon-grotesque", "Brandon Grotesque", "Jost", system-ui, sans-serif;
  --font-body: "futura-pt", "Futura PT", "Jost", system-ui, sans-serif;
}
```

- With Tailwind v4, put the same variables in `@theme`. The names already follow its `--color-*` and `--font-*` scheme.
- **More tints:** mix a brand color with white at the guide's steps of 80, 60, 40 and 20%, e.g. `color-mix(in srgb, var(--color-kmvt-blue) 20%, white)`.
- **Hover and pressed states:** darken the same color, e.g. `color-mix(in srgb, var(--color-kmvt-purple) 85%, black)`. Don't change the hue.
- Don't add new hues. If one seems needed, ask.

## Type

- **Loading:** fonts come from KMVT's Adobe Fonts web project, `<link rel="stylesheet" href="https://use.typekit.net/bqk6vot.css">`. Never self-host Brandon or Futura files; the license covers only Adobe's embed code.
  - The kit needs brandon-grotesque 700 and 900, and futura-pt 400, 400 italic and 500, with font-display set to swap.
  - Self-host Jost (SIL OFL, woff2) as the fallback.
- **Brandon Grotesque is for headings only**, never body text. **Futura PT Book is for all body text.**
- **Headings:** purple, Brandon 700, Title Case. On colored backgrounds they're white.
- **Body text is never blue:** ink, or white on colored backgrounds. Intros under headings use the Body style, so every block's text is the same size.
- **No ALL CAPS in Brandon**, except acronyms (KMVT). Body text always uses normal capitalization.
- **Bold all-lowercase Brandon** is for display words, playful graphics and button labels.
- **Emphasis** in body text uses weight 500, not 700.

| Role                   | Font, weight               | Size                                         | Line height | Color           |
| ---------------------- | -------------------------- | -------------------------------------------- | ----------- | --------------- |
| Display (bold moments) | Brandon 900, lowercase     | `clamp(4rem, 12vw, 9rem)`                    | 0.9         | purple or white |
| Heading (h1)           | Brandon 700                | `clamp(2.25rem, 3vw + 1.25rem, 3.5rem)`      | 1.05        | purple          |
| Subheading (h2)        | Brandon 700                | `clamp(1.625rem, 1.5vw + 1.125rem, 2.25rem)` | 1.15        | purple          |
| h3                     | Brandon 700                | 1.375rem                                     | 1.2         | purple          |
| Body                   | Futura 400                 | 1.125rem                                     | 1.6         | ink             |
| Small, meta            | Futura 400                 | 0.875rem                                     | 1.45        | muted           |
| Eyebrow, label         | Brandon 700, sentence case | 0.875rem                                     | 1.2         | muted           |
| Button                 | Brandon 700, lowercase     | 1rem                                         | 1           | white on purple |

- Keep body text to about 68ch wide and left-aligned. Center only short hero lines.
- Use `font-variant-numeric: tabular-nums` for times and for numbers in tables.

## Logo

- **Use the supplied artwork only** (see [Brand assets](#brand-assets)). The variants are:
  - `Horizontal_Full Text`: "Kmvt" with "Silicon Valley Community Media" below (the primary logo)
  - `Horizontal`: "Kmvt"
  - `Vertical`: the mark above "mvt"
  - `Icon`: the mark alone
  - `Icon_Site Text`: the mark above "kmvt15.org"
- The wide "KMVT 15 / Silicon Valley Community Media" lockup that the guide uses as a letterhead isn't in the folder. Ask before using it.
- **Never retype it.** Don't type "mvt", "KMVT 15" or "Silicon Valley Community Media" in a font to rebuild the logo. Never stretch, crop, rotate, outline or add effects to it.
- **Colors:** one solid color, either purple (the default), blue, green, white or black. Blue and green have no files, so recolor on the web:
  - Inline the SVG, delete its `<style>` block and `id`, and set `fill="currentColor"`. Every file uses the same `.cls-1` class, and an inline `<style>` applies to the whole page, so two inlined logos would clash.
  - Or use the SVG as a CSS `mask` over a `currentColor` background.
- **Contrast:**
  - **Do:** purple or green on white; white on purple, blue, green or a tinted photo.
  - **Don't:** green on blue, black on purple, or any color on a busy untinted photo.
  - **Squint test:** if you squint, the K must still be clear.
- **Clear space:** keep a margin the size of one of the mark's four squares on every side, with nothing inside it.
- **Small sizes and repeating patterns** (favicons, tiny badges): use the mark alone.
- **Site header:** `Horizontal` in purple, top left. Use `Horizontal_Full Text` only where it's big enough for its small line to stay readable.

## Layout

- **Page:** white, with content centered at a maximum of about 72rem.
- **Phones:** a 16px side gutter and no horizontal scroll. Stack columns below about 720px.
- **Spacing:** use a 4px grid. Leave generous space between sections (64–128px) and keep groups tight.
- **Section backgrounds:** each page section is one of five:
  - **White**, the default.
  - **Light:** purple at the guide's 20% step (`#e4d3e4`, `--color-kmvt-purple-20`). Text is dark, and links are purple, since blue is only 3.2:1 here.
  - **Purple** and **Blue**, with white text.
  - **Green**, with white text. That's only 3.4:1, so keep green sections to large text: headings, stats and short promos, not long body copy.
- **Header:** lockup on the left, nav on the right, and a 3px purple rule underneath. The current nav item is purple text on the purple tint.
- **Corners:** softly rounded, like the mark:
  - 4–6px for buttons, inputs and badges
  - 8px for cards, dialogs and photos
  - up to 24px for large panels and photo frames
- **Shadows:** only on floating things like menus and dialogs, never on cards.

## Components

- **Primary button:** purple fill with a white, lowercase Brandon 700 label, 6px radius, about 44px tall. Use one per view. On purple, blue or green sections it's white with an ink label.
- **Secondary button:** white with a 1px card-border and an ink label, also lowercase. On purple, blue or green sections it's a white outline with a white label.
- **Destructive button:** accent red.
- **Links:** blue and underlined (1px line, 2–3px offset).
- **Cards:** no border and an 8px radius. Card gray on white sections, white on all the others, so the fill alone sets them apart. A photo, if any, fills the top edge.
- **Panels** (tables, forms): white with a card-border.
- **Inputs:** white, 1px border, 4–6px radius. On focus, the border turns purple with a soft purple ring.
- **Badges and status:** tint background, accent text, small Brandon 700. A status row may have a colored bar along its left edge.
- **Focus:** use `:focus-visible` only, with a 2px blue outline offset 2–3px. Don't show a ring after mouse clicks.
- **Motion:** 120–200ms ease-out on color, opacity and small movements. Nothing bouncy. Honor `prefers-reduced-motion`.

## Bold moments

Use these for heroes, section openers and promos. Use one idea per section, and never put one behind long text or a form.

- **Color panels:** full-bleed purple, blue or green blocks with white text.
  - Edges may tilt slightly (about 5°), with the corner where they meet softly rounded.
  - Where two panels overlap, fill the overlap with its overlapping-light color (purple + blue → `#4e21b8`). Don't use opacity or blend modes.
- **Overlapping letters:** giant bold lowercase letters in brand colors, cropped at the page edge, with overlap colors where they cross.
  - They're decorative: build them as SVG with `aria-hidden="true"`, and keep the real heading as text.
- **Gradients:**
  - **Allowed:** purple → blue, purple → blue → green, or one brand color → white. Spread each transition across the full width.
  - **Not allowed:** purple between blue and green, and fading to black.
- **Mark as a photo frame:** clip a photo to the K mark with an SVG `clipPath`.
  - Keep every face and the key subject fully visible.
  - Aim the central prism at the subject.
- **Notch split:** divide a photo from a color block with the mark's triangle, with a rounded tip.
  - Prefer the notch cutting into the block (it reads as a K) over a point aiming forward like an arrow.
- **Tinted photos:** when text or the logo sits on a photo, tint the photo with a brand color first (grayscale plus a brand-color layer with `mix-blend-mode: multiply`).
- **Photos generally:** prefer real KMVT photos of people making media.

## Accessibility

Contrast against white:

| Color                  | Ratio | Use for text?                                                     |
| ---------------------- | ----- | ----------------------------------------------------------------- |
| Purple                 | 8.9:1 | Any size                                                          |
| Blue                   | 4.6:1 | Any size, but don't lighten it                                    |
| Muted                  | 5.3:1 | Any size                                                          |
| Green                  | 3.4:1 | Large text only (24px+, or 19px+ bold); otherwise fills and icons |
| Accent green `#00826d` | 4.8:1 | Small green text                                                  |

- **White text:** any size on purple or blue. Large or bold only on green or `#0090bd`.
- **Tints and overlap colors** are surfaces. Check contrast before putting text on them.
- **Images:** every meaningful image has alt text. Decorative shapes are `aria-hidden`.
