# Hundred Views — a woodblock card duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Yalo-z/hundred-views-card-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Yalo-z/hundred-views-card-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Two painters. One lacquer scroll. A hundred views to print.

You and the Rival Painter take turns placing woodblock picture cards —
Wave, Mountain, Moon, Torii, Pine, Crane, Maple, Lantern, each in Dawn,
Day or Night colours — onto a 4×4 scroll. Every card carries four edge
suits (Wave, Cloud, Lantern, Pine, told apart by colour and shape).
Where your card's edge suit matches a neighbour's, a gold kintsugi
bridge forms: +40 points each, and two or more bridges at once trigger
a RESONANCE combo. The two gold-foil squares double whatever you print
on them. Highest score when the scroll fills wins; the target is 800.

## How to play

- **Click** a card in your hand, then a glowing square. Hovering shows
  a ghost preview and the exact points, RESONANCE included.
- The Rival Painter answers every print, greedily taking its best
  bridge — its hand is face-up at the top, so read it and block it.
- **Swap card** (3 per game) trades a dead card for a fresh print.
- **Gold Foil** (once) turns the selected card into a wild 9 that
  bridges every edge suit — save it for a triple resonance.
- Keyboard: 1/2/3 pick a card, arrow keys move the frame, Enter
  prints, S swaps, G foils, R starts a new scroll, M mutes.
- Synthesized WebAudio plucks, drifting cherry petals, a screen-reader
  status line, zero assets, zero network: open `game/index.html` in a
  desktop browser and play. `?shot=play|title|win|loss&seed=7` shows
  deterministic showcase states played by the real rules.

## Design notes

Cards are composed from parts — eight centre motifs × three season
palettes × four edge suits — so a hand always reads as a set of prints,
and the shared ridge line on every card makes neighbours look like one
continuous scroll. The board starts with two seed fragments beside the gold
squares, so the first decision is already about bridges, not placement
in a vacuum. Source is split by job: `config.js` (layout, palette),
`cards.js` (deck), `art.js` (motifs and suits), `game.js` (rules and
the rival), `render.js` (table, hands, overlays), `main.js` (input,
sound, shot staging). Screenshots are deterministic states of the real
game, rendered by its own drawing code.

MIT licensed; see `LICENSE`.
