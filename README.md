# LiquidityPro Web App

Public build of LiquidityPro for GitHub Pages.

## Live URL

https://hmadilshah.github.io/liquidity-pro-webapp/

## Enable Pages (one click)

If the link 404s, open **Settings → Pages** on this repo and set:

- Source: **Deploy from a branch**
- Branch: **main** / **/** (root)
- Save

GitHub finishes publishing in about a minute.

## Alerts and prices

This Pages build forwards `/api` to the live desk at https://liquidity-pro-785a.apps.grok.bot so Yahoo stays server-side (no third-party proxy). For the public Pages URL to load prices, set that Grok app to **Public** in Publish Settings. The private Grok URL keeps working for signed-in use either way.
