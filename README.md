# Swalpa

Learn to read shop signs and talk to people in a new Indian city.

You learn the letters on a shop's sign, read it, and the shutter opens. Then you order out loud, and the shopkeeper answers.

Two shops work today: a tea shop in Kochi (Malayalam) and a coffee counter in Bengaluru (Kannada).

## How Sarvam is used

| Product | Job |
|---|---|
| Saaras v4 | Hears you read the sign and place your order |
| Sarvam 105B | Plays the shopkeeper and notes what you asked for |
| Bulbul v4 Flash | Speaks every letter, phrase and reply |

The landing demo plays saved audio, so it uses no credits.

## Set up

You need Node 22.18 or newer and a [Sarvam API key](https://indus.sarvam.ai/key-management).

1. `npm install`
2. Create `.env` with `SARVAM_API_KEY=your_key`
3. Create `.env.development.local` with `VITE_API=http://localhost:8787`
4. In one terminal: `npm run worker -- --env-file .env`
5. In another: `npm run dev`, then open http://localhost:5173/swalpa/

## Checks

- `npm run check`: spelling rules and content. Free, works offline.
- `npm run check:api`: real Sarvam calls through the local server. Costs about 1 rupee.

## Privacy

Recordings go to Sarvam AI to be understood. Swalpa does not store them. Your name and choices stay in your browser.

The Malayalam and Kannada lines have not yet been checked by native speakers.
