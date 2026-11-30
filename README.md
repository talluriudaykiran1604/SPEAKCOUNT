# SPEAK COUNT

**A voice diary for domestic workers in India.** Record attendance, leaves and salary advances by speaking in Telugu or English (including mixed "Tenglish"), and get a clear, shareable month-end pay calculation. Built for the *India Runs on Voice* hackathon (Scaler x Wispr Flow). Theme: Livelihoods and small business. State: Telangana.

## The problem
Domestic workers (maids, cooks, cleaners) have no record of the days they worked, the leaves they took or the advances they received. At month end the employer says "you missed 6 days", she remembers 3, and she has no proof. She cannot read or write a notebook, so she usually loses the argument.

## What it does
- **Daily check-in by voice:** "Ivala Sharma garu intiki vellanu, Reddy garu intiki vellaledu, jwaram vachindi." The app reads it back and saves only after she says "avunu".
- **Advances and balance:** "Sharma garu daggara rendu vela rupayalu advance teeskunnanu", "Reddy garu intlo enni rojulu selavu ayyindi?"
- **Month-end summary, spoken:** "Nela lekka cheppu." Pay = salary / 30 x days worked - advances.
- **Share proof:** "Sharma gariki pampu" opens a WhatsApp summary. The employer needs no app.
- **Undo:** "Tappu ayyindi, teeseyi."
- **When things go wrong:** unclear audio gets a spoken retry, then tap-only cards; employer names are matched by sound and spelling; read-back confirmation before saving; entries are stored on the phone and work offline.

## Run it (no secret keys needed)
```bash
docker compose up --build
```
Open http://localhost:8080 in Chrome. Telugu is the default language; English is available. Tap **Load demo data** to try the full flow instantly.

Without Docker: open `index.html` through any static server.

## How it works
- `logic.js`: Telugu/English strings, number words, fuzzy employer matching, intent parsing, pay maths (tested with `node test.js`).
- `app.js`: screens, speech in/out, confirmation flow, local storage.
- Speech in: browser Web Speech API (te-IN, en-IN). The text box also accepts Wispr Flow dictation.
- Speech out: browser SpeechSynthesis. Data stays on the device (localStorage).
- AI understanding: not enabled (key not set). Built-in Telugu/English/Tenglish rules handle the flow; an optional language model is planned for unusual phrasing.

## Impact goals (3-month pilot, about 50 workers)
70% log 5+ days a week by week 4; 85% of voice entries confirmed without correction; month-end pay disputes cut by at least half; 60% of workers share a monthly summary.
