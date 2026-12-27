# Exploded Bank App: style system

## Colour
background #0B0C0E with a dark silk image, text #FFFFFF, muted text white at 62%, no accent colour.

## Type
Hanken Grotesk: balance 100 px weight 300, everything else 20 to 24 px weight 500. One family, large light numbers, small medium labels. All sizes and gaps are even numbers.

## Glass
Real refraction in WebGL, not a blur layer. A clear centre, a bright 2 px rim lit from the top left, a soft bend at the edge. It always sits over an image with light and dark areas, over flat black it cannot be seen. Outer panels have a radius of 48 to 72 px, controls are fully round.

## Icons
One line set, one stroke weight, 26 to 38 px. No emoji.

## Motion
- Changes take 1 to 2 seconds with a soft start and stop, no bounce.
- Elements travel to their new place instead of fading out and in.
- Delays of 50 to 100 ms between neighbours.
- The change spreads from the control that was pressed.

## Rule of this piece
Nothing appears from nowhere. Each new element is an old one that moved.
