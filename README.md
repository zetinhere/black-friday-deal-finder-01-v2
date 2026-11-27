[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/zetinhere/black-friday-deal-finder-01-v2/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/zetinhere/black-friday-deal-finder-01-v2/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# Deal Score — Black Friday 2026, ranked by how real the deal is

Twenty Black Friday and Cyber Monday deals, checked on 27 November 2026 and ranked by a transparent **Deal Score** — not by how loud the red sticker is.

Each deal gets a score from 0 to 98, computed the same way from its own numbers:

```
score = 0.65 × discount% + 0.35 × min(100, dollars saved ÷ 2) + verdict bonus
```

The verdict bonus is +18 for a **New low**, +10 for a **Strong price**, +4 for a **Fair price** and 0 for a **Modest cut**. A score of 80+ is excellent, 65–79 great, 50–64 good, 35–49 fair, under 35 weak. The score rewards a deep cut and a big dollar saving; it punishes a "sale" that barely moves the price — like the Switch 2 bundle's 9%.

## What it is

A static site (no build step, no network requests) with:

- **20 real deals** across Audio, Computing, TV & Streaming, Home & Kitchen, and Gaming & Toys — each with product, store, store link, sale price, usual price, discount, check time, source, and an honest "is it really a deal" verdict.
- **Search and filters** by category, store and discount, plus sorting by Deal Score, biggest discount, biggest saving, or lowest price. Filtered views are shareable links (`?category=Audio`, `?q=dyson`).
- **A hero card** for the best deal right now, with a score ring.
- **Cross-store notes** where the same product is cheaper (or the same price) elsewhere.

## How each price was checked

Every price was read on **27 November 2026** from the named store's own listing or from a deals roundup that named the store. Each deal card names its source. Store links go to the store's search for that exact product, so you can confirm the price yourself before you pay. Prices move fast on Black Friday — check the price in your cart.

## Run it

```sh
node main.ts            # writes the hand-in to /output (or MAKEFUN_OUTPUT_DIR)
```

To look at the site, serve `app/` with any static server, e.g. `python3 -m http.server` inside `app/`, and open `index.html`.

## Entry

Built for the [make.fun Black Friday deal finder bounty](https://make.fun/bounty/black-friday-deal-finder-01). Try make.fun yourself: https://make.fun/r/jc69fpy6
