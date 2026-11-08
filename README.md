# Sushi Belt

A small sushi conveyor-belt puzzle game for phone, tablet and computer.
It runs in the browser. No install, no build step: it is one file, `index.html`.

## How to play

1. Tap a column. Its top sushi (the one that floats a little) jumps onto the belt. One tap = one sushi.
2. Guests sit around the belt. Each guest shows what they want and how many.
   When that sushi passes them, they take it.
3. The belt has limited space (`Belt 12 / 30`). Sushi that nobody wants stays on the belt.
   If nobody wants what is on the belt and there is no room for more, the belt is stuck and you lose.
4. The **NEXT** sign shows what the next guests will order. Use it to plan.
5. Serve all dishes to win the level. You get more stars if you keep the belt emptier.

Keyboard: `1`–`5` tap a column, `R` restarts the level, `M` turns sound on or off, `Enter` presses the button on a panel.

## What it looks like

The restaurant is drawn in 2.5D: a simple perspective camera makes the far side of the counter
smaller, the kitchen sits lower than the belt, and plates lie flat on the belt.
Sushi have thickness, light and soft shadows. When you tap, the sushi jumps toward the camera,
flips once in the air and lands on a plate with a small bounce. Guests rise up from behind the
counter, chomp their food, and leave with a happy hop.

Small rewards: a rising sound when you serve several dishes in a row (combo), a short phone
vibration on Android, popping counters, buttons that press in, stars that fly in when you win.

## Run it

- **On your computer:** open `index.html` in a browser.
- **On a tablet or phone:** turn on GitHub Pages for this repository
  (Settings → Pages → Build and deployment → Source: *Deploy from a branch* → pick the branch and `/ (root)`).
  Then open the Pages link on the device.

## How the levels work

Levels never run out. Each level is made from a fixed seed, so level 10 is the same for everyone.

- Guests order sushi kinds in "waves", so some kinds are wanted early and others late.
- Later levels put more late sushi on top of the columns, so you must dig and plan.
- Every level is checked by a solver before you play it, so every level can be won.
- The belt size is chosen by testing a simple "casual player" bot many times:
  early levels give a lot of space, later levels give less.

Your current level and the sound setting are saved in the browser.

## Credits

Original game code and drawings. The idea of the gameplay came from a mobile ad that showed a
sushi belt game; this project does not use any art, names or characters from that ad.
