# 🀄 Chinese Flashcards

A spaced repetition flashcard app for learning Chinese characters.

## Features

- **Spaced Repetition** — SM-2 algorithm adapts to how well you know each card
- **Text-to-Speech** — Hear native pronunciation (uses Web Speech API)
- **20 Starter Words** — Common vocabulary to get you started
- **Add Your Own** — Create custom cards with pinyin and examples
- **Quick Add** — One-tap common words
- **Progress Tracking** — Due cards, total count, streak counter
- **Offline Support** — All data stored in localStorage

## How It Works

1. **Study** — See a character, try to recall the meaning
2. **Flip** — Tap to reveal pinyin and English
3. **Rate** — How well did you know it?
   - **Again** — Forgot it (shows in 1 min)
   - **Hard** — Struggled (shows in 10 min)
   - **Good** — Got it (shows tomorrow)
   - **Easy** — Knew it instantly (shows in 3 days)

The app automatically schedules reviews based on your ratings.

## Quick Start

Just open `index.html` or deploy to any static host:

```bash
# Local preview
python -m http.server 8080

# Deploy to Vercel
vercel
```

## Tech Stack

- Vanilla HTML/CSS/JS
- No dependencies
- LocalStorage for persistence
- Web Speech API for pronunciation

## Customization

Edit `app.js` to:
- Add more default cards (see `defaultCards` array)
- Add quick-add suggestions (see `quickAddWords` array)
- Adjust the spaced repetition intervals

## Screenshots

| Study | Rating | Browse |
|-------|--------|--------|
| ![Study](screenshot-study.png) | ![Rating](screenshot-rating.png) | ![Browse](screenshot-browse.png) |

---

Made for Malcolm's Chinese learning journey 🚀
