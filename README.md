# Inside the 555

## ▶ [Play it here](https://kevinvw2000-github.github.io/555-chip-runner/)


A first-person run through an NE555 timer (DIP-8). The corridors follow the real block diagram: three 5 kΩ resistors, two comparators, an SR flip-flop, a discharge transistor, a reset stage and a totem-pole output. The gold gates in the plastic wall are the 8 pins.

Two versions, switchable in the game (the on-screen button, or V):

- **How it works:** the block diagram as a maze.
- **Real silicon:** the die, with its 25 transistors and 16 resistors in roughly their true places and sizes (wiring routes are simplified). A schematic panel highlights where you are (C, or the SCHEMATIC button on a phone). Part positions and roles follow [Ken Shirriff's 555 die teardown](https://www.righto.com/2016/02/555-timer-teardown-inside-worlds-most.html).

No dependencies: open `index.html` (keep `die.js` and `schematic.js` next to it).

**Desktop:** arrows walk/turn, Shift run, A/D sidestep, 1-8 jump to a pin, M map, H hide help.
**Phone:** joystick to walk, drag the right side to look, PINS / MAP / RUN buttons.
