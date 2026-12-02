# Kittens Auto

Automation userscript with a control panel for [Kittens Game](https://kittensgame.com/web/).

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/).
2. If you installed an older "Kittens Auto (v0.1)" script, delete it in the Tampermonkey dashboard.
3. Open the loader link: https://raw.githubusercontent.com/paulohsandrade/kittens-auto/main/loader.user.js
4. Tampermonkey shows an install page. Click **Install**.

## Updates

The loader never changes. Each time the game page loads, it downloads the latest `kittens-auto.js` from this repository and runs it. To get a new version, just reload the game page. The panel title shows which version is running.

## Use

- Open the game. The panel appears in the bottom-right corner.
- Click **Run diagnostics** first. It checks that the game functions the script relies on exist.
- Press **Start**. Automation is off until you do.
- Settings are saved in the browser (localStorage) and survive updates.

## How it decides (v0.3)

- **Goal:** 130 kittens (editable in General).
- **Planner:** picks the cheapest mix of huts / log houses / mansions to reach the goal, measured in seconds of current production. Recomputed every 15 s.
- **Food:** simulates catnip through the next winter (seasons, storage cap, kittens growing to capacity) and sets the farmer count. If farmers would exceed the max share, it builds whichever food building (field, aqueduct, pasture or barn) improves the winter forecast most per second of waiting.
- **Executor:** one target at a time, by priority tier: urgent food → next house (or the food/storage it needs) → support buildings (only if the house is more than 5 min away). The target's resources are reserved; research, upgrades, crafts and other buildings only use what is not reserved or is about to overflow.
- **Workers:** farmers from the food forecast; the rest by weights, with a boost for jobs that produce what the target is missing. Rebalanced every 10 s (immediately when farmers are short).
- **Refining:** catnip becomes wood when the target needs wood, using only catnip the winter forecast does not need.

Reset automation and religion options are saved in the panel but not active yet (stage 3).
