# Les 6 – De fathah (bladzijde 10) – instructievideo

Uitvoer (`uit/`; kopie van de video ook als `les-06.mp4` in deze map):
- `les-06-de-fathah.mp4` – 1920×1080, 30 fps, H.264 + AAC, ca. 62 s
- `voiceover.mp3` – voice-over: Nederlandse zinnen met ElevenLabs-stem George (`JBFqnCBsd6RMkjVDRZzb`, `eleven_multilingual_v2`) + ORIGINELE Arabische boekopnames. Er is niets Arabisch door ElevenLabs gegenereerd. Geen muziek of geluidseffecten.

## Gebruikte originele opnames (`bron/boek-audio/`, uit de app-map `audio/`)
App-naamgeving: bladzijde 10 = **Page6-xx** (bladzijde − 4); `H2-fatha-NN` = letter met fathah in alfabetvolgorde (02 = بَ, 03 = تَ, 05 = جَ).
| Onderdeel | Bestand | Knip |
|---|---|---|
| naam van de letter ب ("baa") | Page4-02 | volledig |
| بَ / تَ / جَ (klank met fathah) | H2-fatha-02 / -03 / -05 | volledig (stilte weggehaald) |
| كَتَبَ: كَ, تَ, بَ, hele woord | Page6-05 (tegel kitaba) | 0,50–0,88 · 1,60–2,00 · 2,455–3,17 · 3,98–5,28 s |
| ذَهَبَ: ذَ, هَ, بَ, woord | Page6-06 | 1,08–1,89 · 2,47–3,06 · 3,54–4,18 · 5,03–6,64 s |
| دَخَلَ: دَ, خَ, لَ, woord | Page6-09 | 0,75–1,60 · 1,93–2,84 · 3,18–3,94 · 4,52–6,06 s |
| أَكَلَ: أَ, كَ, لَ, woord | Page6-08 | 0,23–0,70 · 1,41–1,81 · 2,24–2,96 · 3,59–4,86 s |

De tegelopnames van bladzijde 10 bestaan zelf uit de drie letters met hun korte klank, gevolgd door het hele woord. Die structuur is vastgesteld met silence-detectie en gecontroleerd met spraakherkenning (faster-whisper) op de losse knippen. De woorden كَتَبَ, ذَهَبَ, دَخَلَ en أَكَلَ staan alle vier echt op bladzijde 10 (tegels 5, 6, 9, 8).

## Afwijkingen / punten om te controleren
- **Lange klank بَا:** er is geen aparte opname van "bā" gevonden. Gebruikt is de originele opname van de letternaam ب ("baa", Page4-02), die een lange aa-klank heeft. De balken (1 tel / 2 tellen) tonen de verhouding 1 : 2 uit het boek; de opnames zelf zijn in tijd niet exact 1 : 2 (kort 0,7 s, "baa" ca. 1,0 s).
- **Duur ca. 62 s** i.p.v. 45–60 s: de voice-over is ingekort (de oorspronkelijke tekst gaf 75 s) en de pauzes zijn minimaal gehouden, maar 3 woorden met letter-voor-letter-opnames + herhaaltijd passen niet in 60 s.
- **Nederlandse tekst ingekort** t.o.v. de opdracht (zelfde inhoud, minder woorden).
- Uitspraak van de knippen niet door een mens beluisterd; alleen golfvorm en spraakherkenning. Graag laten beluisteren (vooral de korte letterknippen).
- Latijnse klankhulpjes (ba, ta, dja, ka, dha …) staan als beeldtekst; die zijn mijn schrijfwijze, niet uit het boek.

## Bronnen (`bron/`)
- `maak_glyphs.py` – Arabische tekst (echte Unicode, Amiri = lettertype van de app) → transparante PNG's via Edge. Chromium kleurt de fathah met de kleur van de letter; daarom wordt dezelfde tekst ook zonder fathah gerenderd en worden de extra vlekken (de fathah's) rood gemaakt. Letters blijven verbonden bij het markeren (laag `r_i`/`g_i` per letter).
- `build_audio.py` – monteert voice-over + `timeline.json`. `render_les06.py` – scènes/animaties (Pillow → FFmpeg). `pagina-10.jpg` = `pages/p-10.jpg`.
- `nl/` George-clips (`nl/lang/` = eerste, te lange versies), `boek-audio/` originele opnames, `glyphs/` Arabische plaatjes, `transcribe.py` hulpmiddel (spraakherkenning).

## Opnieuw renderen
```
cd video/lesvideos/les-06/bron
python maak_glyphs.py      # Arabische plaatjes (Edge nodig)
python build_audio.py      # voice-over + timeline.json
python render_les06.py     # video (of: --stil 12.0 30.8  voor losse beelden)
```
Vereist: Python 3 met Pillow, numpy, scipy; FFmpeg; Microsoft Edge.

NIET aan de app gekoppeld (book-data.js, sw.js onaangeroerd) – wacht op goedkeuring.
- George zegt het woord als "fat-ha" (spelling aangepast zodat het minder Nederlands klinkt; oude clips in bron/nl/fathah_oud/).

## Aanpassingen na feedback (10-12-2026)
- "fathah" in de Nederlandse zinnen = Arabisch ingesproken opname (George op فَتْحَة, `bron/nl/fathah_ar.mp3`), ingevoegd door `build_audio.py`.
- De fathah staat dichter op de letter (`maak_glyphs.py`, `GAP`).
- Kop van de boekpagina gecentreerd (`bron/centreer_kop.py`; origineel: `pagina-10-origineel.jpg`).
- Getekend handje vervangen door twee gecentreerde emoji-handjes (dicht -> open).
