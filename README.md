# Frontend Mentor - Article Preview Component

This is a solution to the [Project link](https://www.frontendmentor.io/challenges/article-preview-component-dYBN_pYFT). Frontend Mentor challenges help you improve your coding skills by building realistic projects.

## Table of contents

- [Overview](#overview)
    - [The challenge](#the-challenge)
    - [Screenshot](#screenshot)
    - [Links](#links)
- [My process](#my-process)
    - [Built with](#built-with)
    - [What I learned](#what-i-learned)
    - [AI Collaboration](#ai-collaboration)


## Overview

### The challenge

Users should be able to:

- View the optimal layout depending on their device's screen size
- See hover states for interactive elements

### Screenshot

![](./screenshot.png)


### Links

- Solution URL: [GitHub repository](https://github.com/andreajrujano/fem-article-preview-component)
- Live Site URL: [Article preview component](https://andreajrujano.github.io/fem-article-preview-component/)

## My process

### Built with

- Semantic HTML5 markup
- CSS custom properties
- Flexbox
- CSS Grid
- Vanilla JavaScript
- Mobile-first workflow

### What I learned

#### `id` vs `class` — a refresher, and a new use for `id`

I already knew the difference, but this project gave `id` a new job. Until now I had only used it as an anchor, to jump to a section from a menu (`href="#section"`). Here it is how JavaScript and ARIA find one specific element.

| | `class` | `id` |
|---|---|---|
| Purpose | **Styling** with CSS | **Identifying** one unique element so something else can point to it |
| Can it repeat? | Yes | No, it is unique on the page |
| Who uses it | CSS | JS (`getElementById`), `aria-controls`, `label for`, `#anchor` links |

The same element can have both, each with its own purpose:

```html
<div class="share__menu" id="share-menu" hidden>
```

```js
const shareMenu = document.getElementById("share-menu");
```

- `class` → for CSS
- `id` → for JS and for `aria-controls`

#### `aria-controls` and `aria-expanded`

```html
<button aria-controls="share-menu" aria-expanded="false">  ← "I control #share-menu and it is closed"
<div id="share-menu" hidden>                               ← "I am share-menu"
```

- `aria-controls` **points to an `id`**, never to a class. If the `id` doesn't exist, the connection leads nowhere.
- `aria-expanded` says whether the controlled element is open (`true`) or closed (`false`). JavaScript updates it on every click.
- Both must match what is on screen: if the panel is visible, `aria-expanded` must be `true`.

#### The `hidden` attribute vs `display`

I knew `display` well (I use `display: flex` all the time), but not the HTML `hidden` attribute. It hides an element visually **and** from screen readers and keyboard navigation, unlike `opacity: 0`.

The catch: `hidden` only works because the browser's own stylesheet has `[hidden] { display: none; }`, and **author styles always beat browser styles**. So this brings the panel back even though it has `hidden`:

```css
/* WRONG: The panel is visible even with the hidden attribute */
.share__menu {
  display: flex;   /* wins over the browser's [hidden] { display: none } */
}
```

The fix is to restate `display: none` for the hidden state, with a more specific selector:

```css
/* RIGHT: hidden works again */
.share__menu {
  display: flex;
}

.share__menu[hidden] {
  display: none;   /* class + attribute is more specific than class alone */
}
```

A global alternative is `[hidden] { display: none !important; }` in the reset, so `hidden` always wins in the whole project.

Toggling it from JS: `hidden` is a **boolean attribute**, so what matters is whether it exists, not its value. `setAttribute("hidden", "false")` still hides the element. The `.hidden` property is the easy way:

```js
shareMenu.hidden = true;   // adds the attribute → hidden
shareMenu.hidden = false;  // removes it → visible
```

#### Styling the active state with an attribute selector

```css
.share__button[aria-expanded="true"] {
  background-color: var(--color-grey-500);
  color: var(--color-white);
}
```

- **What it is:** an attribute selector. The style applies only while the button has `aria-expanded="true"`, i.e. while the panel is open.
- **Why not a class** like `.share__button--active` or `.is-active`:
  - JS **already has to** update `aria-expanded` so screen readers announce "expanded / collapsed". A class would be a second thing to keep in sync.
  - With the style tied to the attribute, what is **seen** and what is **announced** come from the same source. The button can't look active while the screen reader says "collapsed", or the other way round.
  - If I forget to update `aria-expanded`, I notice it because the style doesn't change. The accessibility bug becomes visible.
- **General rule:** if a state already exists as an ARIA attribute (`aria-expanded`, `aria-pressed`, `aria-selected`, `aria-current`…), style it from that attribute instead of duplicating it with a class.

The toggle ended up driven by a single source of truth:

```js
button.addEventListener("click", () => {
  const isOpen = button.getAttribute("aria-expanded") === "true";
  button.setAttribute("aria-expanded", String(!isOpen));
  shareMenu.hidden = isOpen;
});
```

#### Focus ring with `:focus-visible`

```css
.share__button:focus-visible {
  outline: 2px solid var(--color-grey-900);
  outline-offset: 2px;
}
```

- **What it is:** a pseudo-class that applies when the element has focus **and** the browser decides the focus should be shown, mainly when navigating with the keyboard (`Tab`).
- **Difference from `:focus`:**
  - `:focus` applies whenever the element has focus, including after a mouse click. That's why many people remove it (`outline: none`) "because it looks ugly", and break keyboard navigation.
  - `:focus-visible` applies when tabbing, but not on click. Keyboard users see where they are; mouse users don't get an unnecessary ring.
- **Why it matters:** a keyboard user needs to know which element `Enter` or `Space` will activate. Without a focus indicator they are navigating blind.
- **`outline`, not `border`:** `outline` takes no space in the layout, so the button doesn't "jump" when it gets focus. `outline-offset` separates it slightly from the circle so it stands out.
- **Never** use `outline: none` without a visible alternative.

#### Semantic HTML

- **`<time datetime="…">`:** the visible text is for people, the `datetime` attribute is a machine-readable date for browsers, search engines and assistive tech.

```html
<time datetime="2020-06-28">28 Jun 2020</time>
```

- **Icon-only buttons:** a button whose only content is an icon has no text, so a screen reader would announce just "button". The fix has two parts:
  - `aria-label` on the `<button>` gives it its accessible name: "Share, button".
  - `aria-hidden="true"` on the `<svg>` hides the icon itself from assistive tech, so it doesn't add noise (it's decorative: the label already says what it does). For an `<img>` icon, `alt=""` does the same job.

```html
<button class="share__button" type="button" aria-label="Share"
        aria-expanded="false" aria-controls="share-menu">
  <svg width="15" height="13" aria-hidden="true">…</svg>
</button>
```

The same idea applies to the social links: each `<a>` carries `aria-label="Share on Facebook"` and its icon has `alt=""`.

- **Lists for groups of similar items:** the three social links (Facebook, Twitter, Pinterest) are items of the same kind — "places to share this" — so they go in a `<ul>` with one `<li>` per link, even though they don't look like a list. A screen reader then announces "list, 3 items" before reading them, so the user knows how many options there are. It's the same pattern as a navigation menu.

```html
<ul class="share__list" role="list">
  <li><a href="#" aria-label="Share on Facebook"><img src="./images/icon-facebook.svg" alt=""></a></li>
  …
</ul>
```

`role="list"` is there because Safari + VoiceOver drops the list semantics when a list has `list-style: none` (which my reset applies). It is redundant in other browsers but harmless.

#### Icons and images

- An `<img src="icon.svg">` **can't be recolored with CSS**. To change its color, inline the SVG with `fill="currentColor"` and control it with `color`. That's how the share icon turns white when the button is active:

```html
<svg width="15" height="13" aria-hidden="true">
  <path fill="currentColor" d="…"/>
</svg>
```

```css
.share__button { color: var(--color-grey-500); }
.share__button[aria-expanded="true"] { color: var(--color-white); }
```

- If the text is already next to the image (the author's name next to the avatar), the image gets `alt=""` so the name isn't read twice.

#### Design tokens: primitive vs composite

This is something I did differently in this project. My first version had one custom property per preset property, like `--text-preset-2-medium-family`, `--text-preset-2-medium-weight`, `--text-preset-2-medium-size`… That *is* a token, but it mixes two levels, and it was redundant (the font family was repeated in every preset) without saving any work (each element still needed five `font-*: var(...)` lines).

Design systems usually separate tokens into levels:

| Level | What it is | Example |
|---|---|---|
| **Primitive** | Raw values, with no meaning | `--color-grey-900`, `--font-size-13`, `--font-weight-bold` |
| **Semantic** (alias) | Says *what* a value is for | `--color-text-heading: var(--color-grey-900)` |
| **Composite** | Groups several properties into one style | "Text Preset 1" = weight + size + line height + letter spacing |

CSS has no native composite tokens (in Figma or in the W3C tokens format, a text preset *is* a single `typography` token). So in CSS:

- **Primitives** live as custom properties in `tokens.css`. They only store values, they don't apply anything:

  ```css
  :root {
    --color-grey-900: hsl(217, 19%, 35%);
    --font-weight-bold: 700;
    --font-size-20: 1.25rem;    /* 20px */
    --line-height-130: 1.3;
    --letter-spacing-025: 0.25px;
  }
  ```

- **Composites** become **classes** that combine the primitives. The style guide defines typography as closed presets (a 20px text is always bold with a 130% line height), so one class per preset mirrors that decision exactly:

  ```css
  .text-preset-1 {
    font-weight: var(--font-weight-bold);
    font-size: var(--font-size-20);
    line-height: var(--line-height-130);
    letter-spacing: var(--letter-spacing-025);
  }

  .text-preset-3 {
    /* … */
    text-transform: uppercase;  /* not a token, but it belongs to the preset */
  }
  ```

- The font family is set **once**, on `body`, instead of being repeated in every preset.

- **Color** is the opposite case: it combines freely with any preset, so it uses **atomic utilities** (one class = one property). The HTML reads as "this preset, in this color":

  ```html
  <h1 class="text-preset-1 text-grey-900">…</h1>
  <p class="text-preset-2-medium text-grey-500">…</p>
  ```

- **Semantic tokens** weren't needed: they pay off with themes or many components, not in a single card.

**Component tokens.** A fourth kind showed up later: custom properties scoped to one component. The card's padding is defined on `.card`, so only its descendants can use it, and both the content padding and the share panel's negative `inset` read the same value. Overriding the token inside the media query updates both at once:

```css
.card {
  --card-padding-inline: 1.875rem;
  --card-padding-bottom: 1.125rem;
}

@media (min-width: 48em) {
  .card {
    --card-padding-bottom: clamp(1.875rem, 3.3482rem - 1.6369vw, 2.5625rem);
  }
}
```

#### Positioning: `relative` + `absolute`

**The rule**

- `position: absolute` takes the element out of the flow (it takes no space and pushes nothing) and places it with `top` / `right` / `bottom` / `left` / `inset`.
- Those coordinates are measured from the **nearest ancestor whose `position` is not `static`** (its *containing block*).
- If no ancestor has a `position`, the reference is the **viewport**. That's why, when my `.footer` selector didn't match anything, the panel covered the whole screen.
- `position: relative` on the parent doesn't move it (without `top`/`left` it stays put); its effect here is to **make it the reference** for its absolute children.
- It's **parent `relative`, child `absolute`**, not the other way round: `absolute` on the parent would take the parent out of the flow and the rest of the card would rearrange.

**Changing the reference per breakpoint**

```
footer.card__footer
├── div.card__author
└── div.share              ← button wrapper
    ├── button.share__button
    └── div.share__menu    ← the panel: always absolute
```

| | `.card__footer` | `.share` | `.share__menu` | The panel is measured from… |
|---|---|---|---|---|
| **Mobile** | `relative` | `static` | `absolute` | the **footer**: with a negative `inset` it covers the footer up to the card edges |
| **Tablet/desktop** | `static` | `relative` | `absolute` | the **button wrapper**: it floats above the button as a tooltip |

- The panel is always `absolute`; what changes is **who its reference is**.
- **Mobile:** the bar must span the full width, so the reference has to be the footer. Measured from `.share` (32px, the size of the button), `inset: 0` would give a 32×32 bar.
- **Tablet/desktop:** the tooltip is centered over the button. With `.share` as the reference, `left: 50%` is the button's center and `bottom: 100%` its top edge. From the footer, `left: 50%` would land near the author's name.
- Setting the footer to `static` on desktop is **not required**: the **nearest** ancestor wins, and `.share` is closer than the footer. It's there for clarity, so the code says explicitly which one is the reference.

**`inset` — and using it like a negative margin**

- `inset` is the shorthand for `top`, `right`, `bottom` and `left`, with the same order as `margin` and `padding`:

```css
inset: 0;                 /* top, right, bottom and left = 0 → covers the whole reference */
inset: 10px 20px;         /* top/bottom 10px, left/right 20px */
inset: 1px 2px 3px 4px;   /* top, right, bottom, left */
```

- `inset: 0` makes an absolute element fill its reference exactly. But the footer sits **inside** the padding of `.card__content`, so `inset: 0` gave a dark bar with a white margin around it instead of one reaching the card edges.
- `inset` accepts **negative values**, which push the element **outside** its reference — the same idea as a negative margin. Using the exact padding of `.card__content` as the negative value makes the bar "break out" of that padding and reach the card edges:

```css
.card {
  --card-padding-inline: 1.875rem;  /* 30px */
  --card-padding-bottom: 1.125rem;  /* 18px */
}

.card__content {
  padding-inline: var(--card-padding-inline);
  padding-bottom: var(--card-padding-bottom);
}

.share__menu {
  position: absolute;
  /* negative values: cross the padding of .card__content up to the card edges */
  inset: calc(-1 * var(--card-padding-bottom)) calc(-1 * var(--card-padding-inline));
}
```

- The negative value must match the padding **exactly**: an `inset` of `-1rem` against an 18px padding left a 2–3px white strip at the bottom.
- Storing the padding in custom properties keeps both in sync. To use a variable as a negative value, write `calc(-1 * var(--x))`; `-var(--x)` doesn't work in CSS.
- The card's `overflow: hidden` + `border-radius` clips the bar to the rounded corners.

**Tooltip techniques**

- `inset: auto` cancels the mobile `inset` before positioning another way.
- **Above the element:** `bottom: calc(100% + gap)`. The `100%` is the height of the reference.
- **Horizontal centering:** `left: 50%` + `transform: translateX(-50%)`. `left` puts the left edge at the center; `translate` moves it back by half of **its own** width.
- `width: max-content`: an absolute element inside a narrow container tends to shrink; this makes it take the width of its content.
- **Triangle with `::after`:** `content: ""`, size 0×0, thick transparent borders and only one colored (`border-top-color` → points down).
- **`overflow: hidden` clips everything that sticks out of the box**, a tooltip included. When removing it, children that relied on that clipping (the image in the corners) need to round their own corners.

```css
@media (min-width: 48em) {
  .card__footer { position: static; }
  .share { position: relative; }

  .share__menu {
    inset: auto;
    bottom: calc(100% + 1.25rem);
    left: 50%;
    transform: translateX(-50%);
    width: max-content;
  }

  .share__menu::after {
    content: "";
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    border: 0.75rem solid transparent;
    border-top-color: var(--color-grey-900);
    border-bottom-width: 0;
  }
}
```

**`z-index`**

- It only works on elements whose `position` is not `static`. That's why the button has `position: relative`: not to move it or to be a reference, but so it can be stacked.
- On mobile, the button sits **outside** the panel with `z-index: 1`, above the bar, so the same button opens and closes it.
- Use small numbers (`1`): a `z-index: 999` usually hides problems instead of solving them.
- On mobile the open panel **covers** the author (it doesn't go below it); the author is still in the HTML.

### Continued development

**Sass in a real build** — functions, breakpoint mixins, BEM nesting and generated utilities.

### AI Collaboration

AI acted as a mentor rather than a developer. I used it to review my own code, to get ideas on how to achieve parts of the page that I did not know how. Receive hints about what to implement.