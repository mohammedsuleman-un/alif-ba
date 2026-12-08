# Nieuwe opnames (ElevenLabs)

Nederlands, Engels en Turks staan al in `voice-manifest.js`. **Arabisch staat er bewust nog niet bij**: dat doen we aan het eind, samen.
Genereren (met `TTS_API_KEY` en stemmen ingesteld): `node scripts/generate-voiceovers.cjs --lang=nl` (of `en`, `tr`, `all`).
Bestand komt in `audio/instructions/<taal>/<id>.mp3`.

## A. Al ingebouwd in de app (opname ontbreekt nog)

| id | Nederlands | Engels | Turks | Waar klinkt het |
|---|---|---|---|---|
| find-word | Kun jij het juiste woord vinden? | Can you find the correct word? | Doğru kelimeyi bulabilir misin? | Begin van de spellen met woorden uit het boek (wereld 5 t/m 9); klinkt één keer, niet bij elke ronde |
| world-2 | Wereld twee: de klinkertekens. | World two: the vowel marks. | Dünya iki: Harekeler. | Tikken op wereld 2 op de kaart |
| world-3 | Wereld drie: de lange klinkers. | World three: the long vowels. | Dünya üç: Med harfleri. | idem |
| world-4 | Wereld vier: de echo-bergen. | World four: the echo mountains. | Dünya dört: Yankı dağları. | idem |
| world-5 | Wereld vijf: de lichtstad. | World five: the city of light. | Dünya beş: Nur şehri. | idem |
| world-6 | Wereld zes: het mistbos. | World six: the misty forest. | Dünya altı: Sisli orman. | idem |
| world-7 | Wereld zeven: de sterrenhemel. | World seven: the starry sky. | Dünya yedi: Yıldızlı gökyüzü. | idem |
| world-8 | Wereld acht: het zon- en maaneiland. | World eight: the sun and moon island. | Dünya sekiz: Güneş ve ay adası. | idem |
| world-9 | Wereld negen: de koranbibliotheek. | World nine: the Qur'an library. | Dünya dokuz: Kur'an kütüphanesi. | idem |

## B. Voorstellen (nog niet ingebouwd; zeg welke je wilt)

Korte uitleg bij de spellen van wereld 5 t/m 9, eenmalig per kind (zoals `slingshot-how`):

| id | Nederlands |
|---|---|
| memory-how | Tik een geluid, luister, en tik dan het vakje dat erbij hoort. |
| zoek-how | Tik alle vakjes die bij de regel horen. |
| vloot-how | Luister naar het woord en tik het bootje met het goede vakje. |
| bubbles-how | Luister en schiet de bel met het goede vakje. |
| harbor-how | Luister en vaar naar de steiger met het goede vakje. |
| stones-how | Luister en spring op de steen met het goede vakje. |
| bridge-tiles-how | Maak de rij af. Zet de ontbrekende vakjes op de brug. |
| quiz-how | Luister goed en kies het juiste antwoord. |

Eventueel ook: een zin bij elke nieuwe wereld voor het eerste niveau (bijv. "Welkom in de lichtstad! Hier leer je…").

## C. Arabisch (aan het eind)

Alle zinnen hierboven (A, en B als we die kiezen), met harakat, jongens- en meisjesvorm waar nodig. Daarna in de bestaande Arabische opnamelijst (`OPNAMES_ARABISCH.md`) zetten, **achteraan**, zodat de nummers van de bestaande opnames niet verschuiven.
