# Karate Slop

A single-player, best-of-three karate game built in Three.js. The first movement or attack starts the clock. Play in a WebGL 2 browser with a keyboard or the on-screen controls.

| Input | Action |
| --- | --- |
| A / D or arrow keys | Move |
| J | Punch |
| K | Kick |
| L | Signature special, costs one Ki |
| Space | Hold to block |
| T | Open the tournament ladder |
| F | Choose fighters |
| V | Choose arena |
| C | Combo list and free practice |
| Esc | Pause |
| M | Sound |

Try J J K for a Cyclone Kick or J K K for a Flying Dragon. Tap each key once. Early taps queue up while the current move plays. Block when your opponent's glove flashes. Practice freezes the match and lets you experiment with unlimited Ki.

The game adjusts 3D resolution if the frame rate drops. For extra headroom, press Esc or tap Pause and switch on **Performance mode**. It limits resolution, reduces weather effects and turns off dynamic shadows. The setting is saved in this browser.

## Tournament

Press T or select the gold Tournament button. Choose a fighter with A and D, the arrow keys, or the on-screen arrows. Press Enter to start. Beat all six rivals, then face Raizan at Inferno Crater for the title.

One round decides each fight. A draw replays the round, and losing lets you retry the same opponent. Higher opponents react faster, block more often and chain longer combos. When Guard! appears, hold Space or the Block button through the counterattack.

Open the ladder with T during a fight to resume or return to your quick match. This browser saves your fighter, wins and losses between fights. Continue starts the current fight from full health after leaving. Starting a new tournament replaces the previous run.

## Arenas

Open Arenas or press V to preview the seven stages. Use the thumbnails, A and D, or the arrow keys to browse. R picks a different arena at random. Select Arena confirms your choice and Esc cancels. You can also change the arena while choosing fighters or from the pause menu.

- Sunset Dojo has an autumn terrace overlooking a mountain valley.
- Neon Heights has a rainy rooftop and a passing elevated train.
- Firefly Grove has moonlit bamboo and stone lanterns.
- Aurora Peak has blowing snow and flags above the treeline.
- Inferno Crater has burning braziers and a cracked volcanic platform.
- Sakura Palace has a castle, swaying lanterns and drifting petals.
- Temple of Dunes has sandstone pillars and blowing sand.

Arena changes preserve the current fight. The game remembers your selection in this browser. Free practice uses a temporary selection and restores your match arena when you return.

## Fighters

Press F or select Fighters. Use A and D for your fighter and the left and right arrows for the CPU. Picking the other fighter swaps sides. Confirming starts a new match and saves the pairing in your browser. Escape cancels. In free practice, changing fighters leaves the suspended match intact.

Each fighter has two exclusive kicks and a special. Tap K twice to link both kicks, then add J or K for a finisher. In free practice, the game displays the name of each kick as you perform it.

| Fighter | Style | K | K K | L (1 Ki) |
| --- | --- | --- | --- | --- |
| Hayate | Balanced | High Roundhouse | Low Sweep | Thunder Rush |
| Kage | Heavy punches | Oni Knee | Cinder Heel | Hellfire Fist |
| Sora | Swift kicks | Fox Hook | Swallow Turn | Blossom Spiral |
| Daigo | Power strikes | Iron Stamp | Mountain Push | Earth Splitter |
| Ren | Fast footwork | Reed Cutter | Windmill | Jade Tempest |
| Akari | Quick punches | Piston Kick | Jet Reversal | Void Barrage |
| Yuna | Aerial kicks | Crane Wing | Moonrise | Moonfall |

Every fighter can use all eight finishers. Press C to see the inputs.

| Inputs | Move | Inputs | Move |
| --- | --- | --- | --- |
| J J J | Sky Breaker | K J J | Twin Palms |
| J J K | Cyclone Kick | K J K | Scissor Kick |
| J K J | Iron Whirl | K K J | Comet Punch |
| J K K | Flying Dragon | K K K | Falling Star |

## Development

Install dependencies with `npm ci`. Start the game with `npm run dev` or `lan-run npm run dev -- --host 0.0.0.0` on this Omarchy machine. The dev links are available while the server is running. Restart it after a reboot.

For offline play, run `npm run build` and open `dist/index.html` in your browser. The file includes the game, fonts and all seven arenas. Rebuild after changing the source.

Run `npm test` for the combat simulation. With the dev server running, `npm run test:browser` tests keyboard and touch interactions in Chromium. It defaults to `http://localhost:5173` and `/usr/bin/chromium`. Override these with `GAME_URL` and `CHROMIUM`.
