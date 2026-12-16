# Margin

Personal growth support for life and business: short, practical ideas with sources, guided paths, quick help for real situations, a daily reflection journal and a review mode that helps you remember what matters.

Open it on your phone and add it to your home screen to use it like an app. It works offline, and everything you save stays on your device.

## What's inside

- **Today**: a daily idea and a feed of 415 cards across life topics (thinking, psychology, stories and parables, words, quotes, classic excerpts) and business topics (work, leadership, strategy, sales, running a business)
- **News** (on the Margin server): a world briefing written each morning from 14 news outlets across the political spectrum, with "What it means for the UK" for every story and links to the original articles
- **Learn**: 14 guided paths (one idea and one action a day) and a **Library** of 30 books read one key idea at a time: 18 public-domain classics in the authors' own words, and 12 modern books summarised in Margin's own words (never quoted). The classics can also be read in full: chapters, saved place, adjustable text size, and select any passage to save it as a card
- **Help**: "I'm facing…" picks the five most useful ideas for 17 common situations
- **Saved**: stashes of saved ideas, plus spaced review
- **You**: streaks, progress by topic, a daily reflection journal, and backup and restore

## Files

- `index.html`: page and styles
- `app.js`: the app
- `cards.js`: the idea library (append new cards at the end so saved ids stay stable)
- `guides.js`: paths, situations and journal prompts (they reference cards by exact title)
- `texts/`: full texts of the classics, one JSON file per book, loaded only when opened. Rebuild them with `tools/convert.py` (see its header for the sources)
- `books.js`: the library. Classics reuse excerpt cards by id; modern books hold their own ideas, written in Margin's words (append ideas at the end of a book so saved ids stay stable)
- `server/`: private sign-in, sync and the daily briefing (`briefing.js`, uses the Gemini API); `deploy/` has the server setup
- `sw.js`, `manifest.webmanifest`, `icons/`: installable app and offline support. Bump `VERSION` in `sw.js` when files change.

Classic excerpts and full texts come from public-domain editions on Project Gutenberg and Wikisource.
