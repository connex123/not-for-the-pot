# Not for the Pot — content counts (all numbers counted from the code)

| What | Count | Where |
|---|---|---|
| Stages | **5** — Poultry Pen, Mile 12 Market, Oshodi Danfo Park, Balogun Christmas Lane, Baba Tunde's Kitchen | `game/src/core/config.js` (`STAGES`), `game/src/world/*.js` |
| Enemy types | **3** — Baba Tunde (chase / search / corner / lunge / stumble), Sule with a catching net, danfo conductors who grab from bus doors | `actors/farmer*.js`, `actors/sule.js` + `run/suleFlank.js`, `hazards/conductorBus.js` |
| Baba Tunde AI states | **8** — chase, corner, windup, lunge, stumble, search, wander (also used when lured), grab | `actors/farmerBrain.js` |
| Power-ups | **4** — Suya-pepper dash, Ankara disguise, Puff-puff decoy, Zobo calabash (+1 life) | `hazards/powerUpPickup.js`, `run/powerUps.js` |
| Environment hazards | **11** — crates (single and stacked), basins, troughs, stew pots, chopping blocks, clotheslines, spilled grain, danfo buses, okada bikes, clay ovens, carving knives; plus Sule's net, conductor grabs and the boss lane attacks | `hazards/*.js`, `run/bossFight.js` |
| Hiding-spot types | **2** — woven hiding basket (pen), ankara canopy (market onward); plus the Ankara disguise (hide anywhere) | `hazards/obstacles.js` |
| Boss | **1** — Baba Tunde in the kitchen: **3 phases** (knife swipes, oven blasts, final double lunge), **9 telegraphed attacks**, boss bar | `run/bossFight.js` |
| Medals | **3 tiers** (bronze / silver / gold feather) per stage = 15 medal slots, best scores saved per stage | `run/stageMedals.js`, `core/gameState.js` |
| Combo | ×1 to **×5** multiplier from clean dodges and near-misses, with a combo meter | `run/comboScore.js` |
| End states | **2** — CAUGHT (comic sack-over-pot scene) and ESCAPED, both with run stats, medals, best and RESTART / STAGE MAP | `ui/endScreen.js`, `world/caughtTableau.js` |
| Screens | **6** — title with Lagos stage map, controls, pause, in-run HUD (lives, timer, distance, score, combo, item slots, boss bar, route minimap), caught, escaped | `ui/*.js` |

Screenshots (4): `1-chase.jpg` cover (Baba Tunde, Sule with net, okada, danfos, cleaver, pickup), `2-title-map.jpg`, `3-kitchen-boss.jpg` (the live boss camera: Baba Tunde running at Iye with the knife raised, two red warned lanes, oven jet, open ESCAPE door), `4-caught.jpg` (Iye's head out of a woven, tied burlap sack over the steaming pot, Baba Tunde grinning with a ladle).

QA note: `?debug=sim&stage=4[&god=1][&seed=N]` runs a scripted bot through the real game loop (no rendering) and then drives CAUGHT / ESCAPED, RESTART and STAGE MAP; the result is written into `#debugOut`. Counts above are unchanged by this: the kitchen's late wall ovens (after 1010 m) now only glow, because the boss's own oven blasts and lunges own those lanes.

## Proposed submission title

Not for the Pot — Lagos turkey escape: 5 stages, 3 enemy types, 4 power-ups, combo medals, kitchen boss

(98 characters; every number above is counted from the code.)
