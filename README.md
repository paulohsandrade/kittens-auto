# Kittens Auto

Automation userscript with a control panel for [Kittens Game](https://kittensgame.com/web/).

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/).
2. Open the install link: https://raw.githubusercontent.com/paulohsandrade/kittens-auto/main/kittens-auto.user.js
3. Tampermonkey shows an install page. Click **Install**.

Updates arrive on their own: Tampermonkey checks the link above and installs new versions when `@version` goes up. To check right away, use **Check for userscript updates** in the Tampermonkey menu.

## Use

- Open the game. The panel appears in the bottom-right corner.
- Click **Run diagnostics** first. It checks that the game functions the script relies on exist.
- Press **Start**. Automation is off until you do.
- Settings are saved in the browser (localStorage) and survive updates.

## Modules (v0.1)

observe · gather · food · jobs · craft · research · upgrades · build · hunt · praise

Back up your save (Options → Export) before trying new versions.
