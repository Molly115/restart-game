# RE:START: restore the city, one puzzle at a time

## Run
- Easiest: unzip, then double-click `index.html`.
- VS Code: open the folder, install "Live Server", right-click `index.html` > Open with Live Server.

## Files
gameState (data), pieces (shapes, generator), board (rules), gameLogic (flow, scoring),
renderer (canvas), cityMap (city art, map), input (mouse/touch), main (menus, sound, loop).

## Concepts shown
HTML structure, CSS flex/grid, variables, 2D arrays, loops, conditions, functions,
pointer events, Canvas 2D (paths, text-free drawing, save/restore), requestAnimationFrame, localStorage.

## Energy
1 per block cell, +10 per cleared line, +5 per extra line in the same move.
Progress is saved in the browser; "Play Again" resets it.
