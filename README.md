# Eth Translator

Translate between English and the made-up **language of Eth** — a tongue spun from English where (almost) every word ends in `eth`.

Live at **https://theonly-coder.github.io/ethtranslator/**

![Screenshot](docs/screenshot.png)

## The rules of Eth

Applied to each word's letter core (capital letters and punctuation are preserved):

1. **Ends in `e`** → only `th` is appended. *make* → *maketh*, *the* → *theth*
2. **Plural ending in `s`** → the `s` moves to the very end, after the `eth`. *Things* → *Thingeths*, *dogs* → *dogeths*
   - The stem follows the same rules, so plurals of `e`-stems also collapse to `eths`: *horses* → *horseths*, *trees* → *treeths*
3. **Every other word** → just append `eth`. *dog* → *dogeth*, *cat* → *cateth*, *green* → *greeneth*

An exception list keeps genuinely-singular `s`-words (`has`, `goes`, `does`, `says`, `is`, `as`, `across`, `class`, `bus`, …) from being mistaken for plurals, so *has* → *haseth* rather than *haeths*.

## Using it

- Type English on the left, the Eth translation appears live on the right (or vice-versa — the direction is whichever side is labelled "English").
- **Swap** button (⇄) flips the direction and moves the current output into the input, so you can immediately translate back. `Ctrl/Cmd+Enter` also swaps.
- **Sample** loads an example sentence; **Copy** copies the output.

## Reverse translation

Going Eth → English is slightly ambiguous: a word like *maketh* could come from *make* (e-rule) or from a hypothetical word *mak* (normal rule) — both encode to the same Eth string. The translator resolves the common cases with a **reverse map built from a 10,000-word English list** (frequency-sorted, so on a collision the more common English word wins), plus **generated plurals** so words like *apples*, *foxes*, *cities* — not in the base list — still reverse correctly. Uncommon words fall back to a consonant/vowel heuristic, so occasional near-misses are possible.

Round-tripping is exact for ordinary prose, e.g.:

> *She has three dogs that go fast and the cats say hello.*
> → *Sheth haseth threeth dogeths thateth goeth fasteth andeth theth cateths sayeth helloeth.*
> → *She has three dogs that go fast and the cats say hello.*

## Tech

- Static site: one HTML page + ES module, no frameworks, no build step
- `js/translator.js` — the encoder/decoder, pluralizer and reverse-map builder
- `js/app.js` — UI wiring (auto-translate, swap, copy, counts)
- `words.txt` — Google's 10,000 most common English words ([source](https://github.com/first20hours/google-10000-english)), MIT
- `ethtest.js` — console smoke test (`import('./ethtest.js')` then read `window.__ETH_TEST`)
