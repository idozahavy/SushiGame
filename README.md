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

### Coins, tips and golden plates

- When a guest takes a sushi, the empty plate hops onto a **plate stack** in front of them.
  Plate colours show the sushi kind (yellow = egg, red = salmon roe, pink = octopus, and so on).
- When the guest is done, every plate turns into **5 coins** that fly to the coin counter.
- **Tips:** the ring around an order bubble is the tip timer. Finish the order while it is
  green for a big tip (3 coins per dish), orange for a small tip (1 per dish), later for no tip.
- **Golden plate:** keep the belt at most half full (the yellow mark on the belt bar) for the
  whole level. The plate next to the bar stays gold while you can still get it. Reward: +25 coins.
- **Golden finish:** the last dish of each level plays in slow motion, the camera zooms in,
  and it ends with a golden flash.

- **Take back (uses coins):** the orange button next to the belt bar costs 15 coins and puts
  the newest sushi without a flag back on top of its column. If the belt gets stuck you can
  pay 60 coins to take back 6 sushi and keep playing.
- **Levels:** the level list shows your best stars and golden plates for every level, and lets
  you replay any level you have reached.
- While sushi with flags are travelling and you are not tapping, the belt runs faster, so you
  wait less.
- The restart button asks for a second tap, so you do not lose a level by accident.

Coins, your level, best stars and golden plates are saved in the browser.

Keyboard: `1`–`5` tap a column, `U` takes a sushi back, `R` restarts the level, `M` turns sound
on or off, `Enter` presses the main button on a panel.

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
- **Every level can be won with the golden plate.** A solver plays each level (one sushi per
  move) and must finish it with at most half of the belt. The belt is then made at least twice
  that size. The plan the solver found is kept with the level and checked again.
- Each sushi gets its owner the moment you send it: if two guests want the same kind, it goes
  to the guest who needs the fewest. A small flag in the guest's shirt colour shows whose sushi
  it is. The solver uses the same rule, so the game always matches the solver.
- Guests wait in one shared line. When any seat is free, the guest who has waited longest sits
  there, and their sushi (with their flag) find them at that seat. The **NEXT** sign shows the
  waiting guests first, then the guests who come later.
- The way to get the golden plate is to be patient: after each tap, wait until the guests have
  eaten the sushi with flags, then tap again. The hint (shown after 10 seconds without a tap)
  follows the golden-plate plan as long as you have followed it too.

Tested: the solver check passes for levels 1–300, and a bot playing the real game this patient
way won levels 1–100 with the golden plate (with different start times and random pauses).
Run the checks yourself (they need Playwright with Chromium):
`node tests/golden-plate-check.js 1 40 2` and `node tests/features-check.js`
(take back, rescue, coins, saved records, level list).

Your current level and the sound setting are saved in the browser.

## Credits

Original game code and drawings. The idea of the gameplay came from a mobile ad that showed a
sushi belt game; this project does not use any art, names or characters from that ad.
