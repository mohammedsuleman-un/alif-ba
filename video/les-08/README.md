# Les 8 – De dammah (bladzijde 12) – instructievideo

Uitvoer:
- `les-08.mp4` – 1920×1080, 30 fps, H.264 + AAC, ca. 96 s (kopie van `uit/les-08-de-dammah.mp4`)
- `uit/voiceover.mp3` – voice-over: Nederlandse zinnen met ElevenLabs-stem George (`JBFqnCBsd6RMkjVDRZzb`, `eleven_multilingual_v2`) + ORIGINELE Arabische boekopnames. De Koranwoorden en letterklanken zijn alleen originele boekopnames. De vaktermen fathah, kasrah, dammah en waaw in de Nederlandse zinnen zijn de door de gebruiker goedgekeurde opnames van George op Arabische tekst (`bron/nl/ar/`), ingeplakt door `build_audio.py`.

## Gebruikte originele opnames (`bron/boek-audio/`, uit de app-map `audio/`)
Bladzijde 12 = audioreeks **Page8-NN** (tegel NN, leesvolgorde rechts→links, boven→onder).
| Onderdeel | Bestand |
|---|---|
| ba/ta/dja met dammah (بُ تُ جُ) | H2-damma-02 / 03 / 05 |
| ba/ta/dja met fathah | H2-fatha-02 / 03 / 05 |
| ba/ta/dja met kasrah | H2-kasra-02 / 03 / 05 |
| كُتِبَ (tegel 2) | Page8-02 |
| خُلِقَ (tegel 1) | Page8-01 |
| ضُرِبَ (tegel 4) | Page8-04 |
| جُمِعَ (tegel 10) | Page8-10 |
| كَبُرَ (tegel 3) | Page8-03 |
| يَهَبُ (tegel 25) | Page8-25 |
De woordopnames bevatten zelf eerst de drie lettergrepen en daarna het hele woord (herkend met spraakherkenning én golfvorm). Alleen de stiltes ertussen zijn ingekort; er is niets uit een klank geknipt. Alle zes woorden staan echt op bladzijde 12.

## Ontbrekende audio
- **Lange waaw (بُو) in scène 4:** er is in het boek geen losse opname van بُو (bladzijde 17 heeft alleen hele woorden). De tijdsbalk "2 tellen" loopt daarom **stil**; de korte dammah (بُ) wordt wel met de originele opname gespeeld.

## Bronnen (`bron/`)
- `maak_glyphs.py` – Arabische tekst (echte Unicode, Traditional Arabic Bold, door Edge gerenderd, dus juiste verbinding en klinkertekens) → transparante PNG's in `glyphs/`; letters en tekens zijn apart (dammah/fathah/kasrah in rood), alle lagen hebben identieke layout.
- `build_audio.py` – monteert voice-over + `timeline.json` (tijdstip van elk onderdeel). `nl/` = George-clips, `boek-audio/` = originele opnames.
- `render_les08.py` – scènes/animaties (Pillow → FFmpeg). Handjes (dicht → open) zoals in les 6. `pagina-12.jpg` = bladzijde 12 met gecentreerde kop (`pagina-12-origineel.jpg` = oude versie).
- `verlaag_tekens.py` – zet fathah/dammah dicht op de letter (wordt door `maak_glyphs.py` aangeroepen).
- `transcribe.py` – hulpmiddel (faster-whisper) om opnames te inventariseren.

## Opnieuw renderen
```
cd bron
python maak_glyphs.py      # Arabische plaatjes (Edge nodig)
python build_audio.py      # voice-over + timeline.json
python render_les08.py     # video (of: --stil 24.5 36.9  voor losse beelden)
```
Vereist: Python 3 met Pillow, numpy, scipy; FFmpeg; Microsoft Edge.

## Niet nagekeken / aandachtspunten
- De uitspraak van de Arabische opnames is niet door een mens beluisterd (alleen spraakherkenning + golfvorm). Graag even laten beluisteren.
- Duur ca. 96 s i.p.v. 45–60 s: er zijn 6 woordopnames van ±3,4 s en 9+3 letterklanken, plus de voorgeschreven uitleg. Tekst is al flink ingekort.
- Betekenis-chips (bv. "kutiba = het werd geschreven") zijn mijn aanvulling; schrappen kan in `WRD` in `render_les08.py`.
- Online in de app (bladzijde 12), `?v=2` in book-data.js.
