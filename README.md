<p align="center">
  <a href="https://aryasuneesh.github.io/swalpa/"><img src="docs/hero.webp" width="100%" alt="An illustrated Kochi street in the evening. A hanging signboard says Swalpa: learn to read the signs around you."></a>
</p>

<h1 align="center">Swalpa</h1>

<p align="center">
  For people who can speak an Indian language but can't read it.<br>
  Walk down a street, learn to read its signs, then talk to the person behind the counter.
</p>

<p align="center">
  <a href="https://aryasuneesh.github.io/swalpa/"><b>Try it in your browser</b></a> ·
  <a href="#how-a-visit-works">How it works</a> ·
  <a href="#run-it-yourself">Run it yourself</a> ·
  <a href="#add-content">Add content</a>
</p>

<p align="center">
  <a href="https://github.com/aryasuneesh/swalpa/actions/workflows/pages.yml"><img src="https://github.com/aryasuneesh/swalpa/actions/workflows/pages.yml/badge.svg" alt="Status of the latest build"></a>
</p>

## Five cities, 81 places

Each street has its own shops, order, colours and people.

<p align="center">
  <img src="docs/cities.webp" width="100%" alt="Five shops, one from each city: a Kochi tea cart, a Bengaluru thindi house, a Delhi momo stall, a Chennai flower stall and a Hyderabad Irani café">
</p>

| City | Language | Places | Some of them |
|---|---|---|---|
| **Kochi** | Malayalam | 16 | Tea cart, bakery, meals place, harbour fish stall |
| **Bengaluru** | Kannada | 17 | Thindi house, Nandini milk shop, hot chips |
| **Delhi** | Hindi | 16 | Momos, chaat, metro station, bookshop |
| **Chennai** | Tamil | 16 | Flower stall, vegetarian mess, sundal cart on the beach |
| **Hyderabad** | Telugu | 16 | Irani café, biryani, bangles beside Charminar |

## How a visit works

You learn a shop's sign one syllable at a time, build the word on its signboard, then read it aloud to go in.

<p align="center">
  <img src="docs/lesson.webp" width="880" alt="A lesson at the bakery. The learner picks what the first syllable says, puts the whole word together on the sign, reads it aloud and walks in.">
</p>

Vowel signs are always taught on a letter, never alone: ബ + േ = ബേ. Once you're inside:

<table>
  <tr>
    <td width="50%"><img src="docs/shelf.webp" alt="Six labelled boxes on a bakery shelf. Two have been found."></td>
    <td width="50%"><img src="docs/board.webp" alt="A cake price list in Malayalam, with the cake without egg picked out"></td>
  </tr>
  <tr>
    <td><b>Find things on the shelf</b><br>Learn two labels, then use them to pick the right item.</td>
    <td><b>Use the board</b><br>Read a price list or notice to solve a small problem.</td>
  </tr>
  <tr>
    <td><img src="docs/talk.webp" alt="The baker asks whether to heat it up, with a yes and a no to answer"></td>
    <td><img src="docs/meet.webp" alt="An old man stops the learner on the pavement and tells them something"></td>
  </tr>
  <tr>
    <td><b>Talk to the shopkeeper</b><br>Practise eight short exchanges, then have a live conversation by voice.</td>
    <td><b>Meet people outside</b><br>Someone may stop you for a chat about words you've already learned.</td>
  </tr>
</table>

There are also errands that join several shops, a sign of the day, practice for letters you missed, and a way to photograph a real sign and see how much of it you can read.

## How it's built

```mermaid
flowchart LR
  subgraph Browser
    UI["React app"]
    Street["WebGL2 street"]
    Clips["Saved lesson audio"]
    Mic["Microphone and photos"]
  end
  subgraph Worker["Cloudflare Worker"]
    Cap["Daily limit"]
    Logic["Matching, prices, prompts"]
  end
  subgraph Sarvam["Sarvam AI"]
    STT["Saaras v4"]
    LLM["Sarvam 105B"]
    TTS["Bulbul v4 Flash"]
    OCR["Document AI"]
  end
  UI --> Street
  UI --> Clips
  Mic --> Cap --> Logic
  Logic --> STT
  Logic --> LLM
  Logic --> TTS
  Logic --> OCR
```

- **The site** is React, TypeScript and Vite, hosted on GitHub Pages. The street is drawn with plain WebGL2, with no 3D library.
- **The voice server** is one Cloudflare Worker. It holds the API key, so the key never reaches the browser.
- **Lessons use saved audio**, so only reading aloud, live conversations and sign photos use Sarvam credits.

### What each Sarvam product does

| Product | Job in Swalpa |
|---|---|
| **Saaras v4** | Hears you read a sign or talk to a shopkeeper |
| **Sarvam 105B** | Plays the shopkeeper, notes what you asked for, and explains photographed signs |
| **Bulbul v4 Flash** | Voices every syllable, phrase and live reply |
| **Document AI** | Reads the words on signs you photograph |

### Design choices worth knowing

- **Prices are checked in code.** The model writes down the order and the server adds it up. If the spoken amount is wrong, the reply is written again before anyone hears it.
- **Speech recognition gets no word hints.** When it was given a shop's words, silence came back as an order nobody had made.
- **Visit history can't steer the prompt.** The browser sends numbered positions for past visits, never text.
- **Usage is capped** at 300 turns a day overall and 80 per visitor. Both limits are in `wrangler.jsonc`.

## Run it yourself

You need [Node](https://nodejs.org) 22.18 or newer and a [Sarvam API key](https://indus.sarvam.ai/key-management).

```sh
git clone --depth 1 https://github.com/aryasuneesh/swalpa.git
cd swalpa
npm install
```

The download is about 170 MB, because the lesson audio is in the repository.

Create two files in the project folder. Git ignores both.

`.env`

```ini
SARVAM_API_KEY=your_key
```

`.env.development.local`

```ini
VITE_API=http://localhost:8787
```

Then start the voice server and the site in two terminals:

```sh
npm run worker -- --env-file .env
```

```sh
npm run dev
```

Open http://localhost:5173/swalpa/. Without a key, the streets and lessons still work, but the live voice features don't.

### Commands

| Command | What it does | Sarvam credits |
|---|---|---|
| `npm run dev` | Starts the site | None |
| `npm run worker -- --env-file .env` | Starts the voice server on port 8787 | Only when you talk or send a photo |
| `npm run build` | Checks types and builds into `dist` | None |
| `npm run check` | Checks spelling rules, prices and content offline | None |
| `npm run check:api` | Makes a few real calls through the local server | About ₹1 |
| `npm run check:prices` | Places orders and checks the totals | About ₹5 |
| `npm run check:places read` | Plays every saved label to speech recognition | Several rupees |
| `npm run check:places talk tea,kn/bus` | Tries the conversation goals, here for two places | Depends on how many places |
| `npm run audio -- --count` | Counts the recordings still missing | None |
| `npm run audio` | Records only what's missing | About ₹2 per 1,000 characters |

The `check:` commands need the voice server running. They count towards the daily limit, so raise `DAILY_TURNS` and `VISITOR_TURNS` in `.env` for long runs.

### Where things are

```text
content/   Every word the app teaches: places, conversations, errands, daily signs
src/       The site
  world.tsx     the walkable street
  Learn.tsx     syllable lessons
  letters.ts    how words are split into syllables
  Trip.tsx      the steps of a visit
  Hunt.tsx      reading a photographed sign
  voice.ts      playback, microphone and calls to the server
worker/    The voice server: API routes, matching, prices and romanisation
scripts/   Checks, and the recorder for lesson audio
public/audio/   Saved recordings, one folder per language
```

## Voice server API

All three routes take `POST` form data and return JSON. Requests must come from an address listed in `ORIGINS`. `city` is `ml`, `kn`, `hi`, `ta` or `te`.

| Route | Send | Get back |
|---|---|---|
| `/read` | `city`, `place`, `word` (`sign` or `w0` to `w5`), and `audio` or `text` | `heard`, `ok` |
| `/turn` | `city`, `place`, `hint` (`en` or `hi`), `history`, and `audio` or `text` | `heard`, `lost`, `line` (text, romanised text, meaning, goals done), `audio` as base64 MP3 |
| `/see` | `city`, `hint` and `photo` (JPEG) | `lines`, `meaning`, `audio` |

Audio and photos can be up to 500 KB. Failures return an `error` such as `bad_request`, `too_long`, `limit` or `busy`.

## Add content

**A place in an existing city**

1. Add its sign, six labels, board and phrases to `content/places.ts`, and its position to `STREET` in the same file.
2. Add its exchanges to `content/talks.ts`.
3. For a new kind of place, add it to `META` and draw its shop.
4. Run `npm run audio`, then `npm run check`.

Add new lines at the end of a list, because recordings are named by position. If you change a line that's already recorded, record it again by name:

```sh
npm run audio -- ml/bakery/g2
```

**A new city**

Add its JSON file to `content/` and list it in `content/cities.ts`. Then add its places and street, and its look in `LOCAL` and `LOOKS` in `src/world.tsx`. Please ask a native speaker to check the wording and the recordings.

## Put your own copy online

1. In `wrangler.jsonc`, set `ORIGINS` to your site's address, such as `https://you.github.io`.
2. Deploy the voice server, then add your key when asked:

   ```sh
   npx wrangler deploy
   npx wrangler secret put SARVAM_API_KEY
   ```

3. On GitHub, set the Pages source to **GitHub Actions**, and add a repository variable named `VITE_API` with your Worker's address.
4. If your repository isn't called `swalpa`, change `base` in `vite.config.ts`.
5. Push to `main`. GitHub checks, builds and publishes the site.

## Privacy

Voice recordings and sign photos go to Sarvam AI to be understood. Swalpa doesn't store them. Your name, choices and progress stay in your browser.

## Credits

- **Speech, conversation and sign reading:** [Sarvam AI](https://www.sarvam.ai). Swalpa was built for the Sarvam Year-End Hackathon 2026.
- **Headings:** Cooper* (SIL Open Font License).
- **Text:** Alte Haas Grotesk by Yann Le Coroller (freeware, shared with its licence note).
- **Indian scripts:** Anek (SIL Open Font License).

Licences for Cooper* and Alte Haas Grotesk are in `src/fonts`.
