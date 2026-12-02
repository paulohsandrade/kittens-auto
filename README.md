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

## Modules (v0.1)

observe · gather · food · jobs · craft · research · upgrades · build · hunt · praise

Back up your save (Options → Export) before trying new versions.
