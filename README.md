# Open Ledger

A browser strategy game about money, trust and history. You guide a village from barter through coins, banks and digital money, making choices along the way. Each choice comes with a short lesson from real history, and some come with cases that were later proven true by released files, court rulings or official hearings.

- Plays in English, Farsi (Persian) and Spanish
- Single HTML file, no install
- "🎙️ Ask" button: ask Obol about any word in the game (full answers need claude.ai; elsewhere a small built-in glossary answers)

## Play

Open `index.html` in a browser, or use the GitHub Pages link for this repo.

## Build

Needs Node.js.

```
cd src
node build.js ../index.html
```

`build.js` joins the modules in `src/` in order, adds the translations from `i18n/`, and writes one HTML file.

## Translations

- `i18n/keys.frozen.tsv`: every English string, with an id
- `i18n/fa/*.txt`, `i18n/es/*.txt`: lines of `kNNN = translated text`
- `cd i18n && node extract.js` finds new strings after you change the code

## Docs

`docs/Learn-by-Living-Game-Bible.pdf`: the design bible.

## License

MIT. See `LICENSE`.
