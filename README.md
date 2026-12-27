# Swalpa

For people who speak an Indian language but can't read it. Learn from the signs, labels and boards you meet every day.

Each place starts with its own sign, learned one syllable at a time: മെ, ഡി, ക്കൽ, സ്റ്റോർ. A vowel sign is always shown and asked on a letter, never by itself. Then come five steps: read the sign aloud, find items on the shelf, read two labels aloud, use the notice board, then talk to the person there.

There are five cities, and each street has its own shops, order, colours and people:

- Kochi (Malayalam, 16 places): tea stall, bakery, meals place, shawarma shop, harbour fish stall and more.
- Bengaluru (Kannada, 17): thindi house, Nandini milk shop, hot chips, jewellery and more.
- Delhi (Hindi, 16): sweet shop, momos, chaat, metro station, bookshop, paratha shop, bangles and more.
- Chennai (Tamil, 16): flower stall, vegetarian mess, fish stall and sundal cart on the beach, and more.
- Hyderabad (Telugu, 16): Irani café, biryani, bangles beside Charminar, kirana, curry point and more.

## How Sarvam is used

| Product | Job |
|---|---|
| Saaras v4 | Hears you read the sign and place your order |
| Sarvam 105B | Plays the shopkeeper and notes what you asked for |
| Bulbul v4 Flash | Speaks every letter, phrase and reply |
| Document AI | Reads real signs you photograph, so you can see which syllables you already know |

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
- `npm run check:places read` or `talk`: every label or every conversation goal. Uses more credits; add place names to `talk` to limit it, such as `talk tea,bus`.

## Privacy

Recordings and sign photos go to Sarvam AI to be understood. Swalpa does not store them. Your name and choices stay in your browser.

## Fonts

Headings use Cooper* (SIL Open Font License). Text uses Alte Haas Grotesk by Yann Le Coroller (freeware, distributed with its licence note). Malayalam, Kannada and Hindi use Anek (SIL Open Font License). Licences are in `src/fonts`.
