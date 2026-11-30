# Yojana Saathi

> **Demo data, simplified criteria, check the official portal.**

Yojana Saathi (योजना साथी) is a calm, voice-first, bilingual helper that suggests
government schemes a person may be eligible for. It is a **client-only React app**:
no server, no backend, no login, no Gemini/API key and no `.env` file.

Everything is sample content for a demo. The eligibility decision is simplified and
is **not** an official determination.

---

## Run with Docker (recommended)

The container builds the app with Node 20 and serves only static files with nginx.

```bash
docker compose up --build
```

Then open **http://localhost:3000** in Chrome and allow the microphone when the
browser asks. Voice works best in Chrome; if voice is unsupported or blocked, the
whole app remains usable with large tap cards and example-phrase chips.

There is no `.env` to create. `.env.example` contains only a comment because the
project needs no variables.

Stop the container with `Ctrl+C` or `docker compose down`.

---

## Run locally without Docker

```bash
npm install
npm run dev
```

Open the URL Vite prints. For a production build:

```bash
npm run build
npm run preview
```

The `dist/` output is a static site. It can be hosted anywhere; nginx in the
Docker image uses a single-page fallback to `index.html`.

---

## What is inside

### Tabs / screens

- **Bolo** (opens first): large Hindi greeting, big centred mic, the assistant's
  current sentence, the live/last user speech in italics, tap cards and
  example-phrase chips that act as spoken input.
- **Mere Kaagaz**: the chosen scheme, a progress ring of ticked documents, a
  document list with a "How to get it" guide sheet (what you need, five numbered
  steps, Listen and an official portal where available), four form steps with the
  current one highlighted, and **Open official portal**.
- **Safe Link**: paste or type a link and check it. `.gov.in`/`.nic.in` with https
  is "Looks official"; an explicit `http://` address or scheme-like words on
  another domain is not. Every result displays and speaks:
  *"This is a simple check, not a guarantee."*

A header language switch, a menu with **Delete my data**, a persistent demo strip,
and a footer saying that nothing is saved on a server are present throughout.

### Languages

Hindi (Devanagari) and English are complete. The first launch shows language cards
(हिन्दी / English); the choice is remembered and can be changed from the header.
Voice keywords accept Devanagari, Roman Hindi and English.

### Voice conversation

`src/voice.js` wraps the browser Web Speech API:

- `SpeechRecognition`/`webkitSpeechRecognition` with `hi-IN` or `en-IN`, interim
  results, a five-second silence retry and confidence handling below `0.6`;
- `speechSynthesis` at rate `0.85`, with recognition stopped while the app speaks;
- tapping the mic while speaking stops it immediately;
- `interrupted`/`canceled` synthesis errors are ignored;
- if there is no installed voice, the reply remains as large on-screen text.

The conversation state machine lives in `src/conversation.js`:

1. greet and detect a **scheme**, a **document** or a **doubt**;
2. read back the request and ask yes/no;
3. ask five profile questions one at a time, skipping anything already known;
4. evaluate the sample schemes and offer the strongest match;
5. after choosing, read each document and then the four form steps, pausing after
   each item and offering document guides;
6. match the eight sample FAQs, or say honestly that the answer is not known.
   The fallback points to the official portal or the nearest eMitra — it never
   invents an answer.

Commands include `next`, `back`, `repeat` and `show papers`, with Hindi variants
(`agla`, `peeche`, `dobara`) and Devanagari equivalents.

### Recovery

- Five seconds of silence → a short retry message and **Retry mic**.
- Recognition confidence under `0.6` → "Did you say this?" with the heard words
  and **Yes / No** buttons.
- Two misunderstandings → large tap cards, read aloud.
- Mic blocked, missing or unsupported → a clear explanation and tap-only path.
- Mixed Hindi and English is accepted through loose keyword matching.

### Eligibility

`src/eligibility.js` applies each scheme's rules:

| Status | Meaning |
| --- | --- |
| `ELIGIBLE` | Every simplified rule passes. |
| `CHECK` | An income band straddles a limit, `prefer not to say`, or an answer is missing. |
| `NOT_MATCHING` | At least one rule fails. |

Eligible schemes are shown first, then Check, each with a one-line reason. Not
matching is collapsed and names the failed rule. Tapping a scheme creates its
Mere Kaagaz page.

Ranges are respected: age groups and income bands can produce **Check** rather than
a false yes. A profile with an age group outside a scheme's range is not matching.

### Sample schemes (`src/data/schemes.json`)

PM-KISAN, PM Mudra Yojana, PM Vishwakarma, PM Suraksha Bima Yojana, PM Jeevan Jyoti
Bima Yojana, Atal Pension Yojana, Post Matric Scholarship for SC Students, National
Means-cum-Merit Scholarship, PM Ujjwala Yojana and SMILE. Each has bilingual names,
benefits, documents, four steps, portal and sample rules.

Document guides live in `src/data/documents.json`; the eight FAQs live in
`src/data/faq.json`.

---

## Privacy and storage

Everything stays in the browser. `localStorage` is the only persistence and it is
wrapped in `try/catch`:

| Key | Data |
| --- | --- |
| `ys.lang` | selected language |
| `ys.profile` | the five simple profile answers |
| `ys.scheme` | the chosen scheme id |
| `ys.docs` | ticked documents, per scheme |

There is **nothing saved on a server**. The header menu's **Delete my data** removes
all four keys and returns to the language screen.

No microphone audio is uploaded by this app; speech recognition and synthesis are
provided by the browser. Some browsers implement recognition using their own online
service — that is outside this app's control, so the app never claims it is offline
voice recognition.

---

## Project structure

```
.
├── Dockerfile              multi-stage node:20-alpine → nginx:alpine
├── docker-compose.yml      one service, http://localhost:3000
├── nginx.conf              static fallback to index.html
├── .env.example            comment only: no variables needed
├── .dockerignore
├── index.html              fonts + metadata
└── src/
    ├── App.tsx             app shell, speech side-effects, storage
    ├── conversation.js     pure conversation reducer and selectors
    ├── voice.js            Web Speech API engine + keyword matching
    ├── eligibility.js      ELIGIBLE / CHECK / NOT_MATCHING rules
    ├── lexicon.js          bilingual options, numbers, income bands
    ├── safelink.js         client-side hostname check
    ├── storage.js          guarded localStorage
    ├── useVoice.js         React adapter for the voice engine
    ├── i18n.js             all interface copy, in both languages
    ├── data/               schemes, FAQs and document guides
    └── components/         Header, tabs, Bolo, Mere Kaagaz, Safe Link, sheets
```

---

## Design notes

- Cream `#FAF5EA` background, indigo `#1B2A41` text, one saffron accent
  `#E8891B`, soft cream lines and error `#B3412E`.
- **Hind** for the interface; **Tiro Devanagari Hindi** only for the large greeting.
- Cream 20px cards, a thin inline-SVG jaali band in the header only, and original
  line icons.
- The only animations are the mic pulse while listening and sound bars while
  speaking. They are disabled with `prefers-reduced-motion`.
- Mobile-first `100dvh` layout with safe-area insets and a fixed bottom tab bar;
  on desktop the app appears in a centred 420px phone frame.
- No gradients, glass effects, purple, emojis or chat bubbles.

---

## Browser notes

Chrome on desktop or Android is the best-tested environment for both speech APIs.
Safari and Firefox support may differ. A user can always complete the flow with the
provided tap cards, example phrases and document sheets.

Fonts are requested from Google Fonts; if that request fails, the defined system
fallback keeps the app readable. No other network call is made by this project.
