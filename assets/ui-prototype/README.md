# Exploded Bank App — banking app redesign in layers

A bright banking app on blue comes apart into four floating plates in 3D. Every card, icon and line of text lifts off, flies to its new place and flips over like a card to show its calm dark glass version, then the phone folds back together with the new design: balance $12,480, cards and transactions. Good for fintech and redesign stories.

## Run

```
npm install
npm run dev      # open the printed local address
npm run build    # production build in dist/
```

## How it works

A self-playing 10-second loop on a 1080 × 1080 stage. `draw(t)` in `src/main.js` sets every element from the time `t`, so the same values can be driven by a click, a drag or your own data. `seek(seconds)` in the console shows any frame; `?render` or `?rec` stops the clock and `window.__render(t)` draws frame `t`.

## Screens

- Desktops and tablets: the stage is scaled to fit the window and centred.
- Phones and portrait tablets: the view zooms in on the main element so it fills the width.

## Files

- `index.html`: the page.
- `src/main.js`: the timeline engine and the component.
- `src/style.css`: layout, look and fonts.
- `public/assets/`: fonts, licence texts and images.
- `STYLE.md`: the style system: give it to an AI to make new screens in the same style.

## Changing the old screen

Texts and colours of both screens are in `src/main.js`. The loop shows a picture of the old screen (`public/assets/before.webp`), so after a change make a new one: open `index.html?render&bake` in a 1080 × 1080 window at 2x, take a screenshot and save it over `public/assets/before.webp`.
