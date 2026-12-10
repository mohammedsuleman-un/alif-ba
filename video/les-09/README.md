# Les 9 – De sukoon (bladzijde 13) – instructievideo (CONCEPT, nog niet goedgekeurd)

Uitvoer (`uit/`):
- `les-09-de-sukoon.mp4` – 1920×1080, 30 fps, H.264 + AAC, ca. 103 s (kopie ook als `les-09.mp4` in deze map)
- `voiceover.mp3` – voice-over: Nederlandse zinnen met ElevenLabs-stem George (`JBFqnCBsd6RMkjVDRZzb`, `eleven_multilingual_v2`, 1,12× tempo) + ORIGINELE Arabische boekopnames. De Arabische voorbeeldwoorden zijn originele boekopnames; de begrippen in de uitleg (zie v2) zijn door George op Arabische tekst ingesproken. Geen muziek/geluidseffecten.

## Gebruikte originele opnames (`bron/boek-audio/`, uit app-map `audio/`; bladzijde 13 = Page9-xx = tegel xx)
De tegelopnames bestaan uit eerst de leesgedeelten, dan het hele woord (stiltedetectie in `seg.json`, controle met faster-whisper per knip).
| Onderdeel | Bestand | Knip (s) | Controle |
|---|---|---|---|
| أَمْ (deel van أَمْرُ) | Page9-04 | 0,09–0,69 | herkend "أم" |
| تَحْ – تَ – تَحْتَ | Page9-05 | 0,13–0,73 · 1,17–1,60 · 2,19–3,23 | **onzeker**: herkend als "ده / ته / ده", woord is in de opname door een kleine dip in twee stukken gesplitst |
| عِنْ – دَ – عِنْدَ | Page9-02 | 0,04–0,77 · 1,03–1,54 · 1,98–3,10 | herkend "عند" |
| مَرْ – يَ – مَ – مَرْيَمَ | Page9-06 | 0,07–0,94 · 1,09–1,78 · 1,91–2,68 · 3,30–4,97 | herkend "مريم" |
| يَعْ – لَ – مُ – يَعْلَمُ | Page9-23 | 0,14–0,94 · 1,27–1,97 · 2,14–2,85 · 3,24–5,08 | herkend "يعلموا" |
| مِنْ – كُمْ – مِنْكُمْ | Page9-11 | 0,17–1,02 · 1,36–2,03 · 2,69–4,15 | herkend "من / كم / منكم" |
Alle woorden staan echt op bladzijde 13 (tegels 5, 2, 6, 23, 11).

## Afwijkingen / punten om te controleren
- **إِنْ en أُسْ: geen originele audio.** De bladzijde bevat geen losse klankvoorbeelden en in de boekopnames is geen eigen opname daarvan gevonden. Ze staan zonder geluid in beeld (stilte). أَمْ gebruikt de originele opname van het eerste leesgedeelte van أَمْرُ (de boekopname zelf knipt het daar op).
- Sukoon: in beeld de gebogen Koran-vorm (U+06E1, zoals in de woorden van het boek) en in scène 2 ook het rondje (U+0652), allebei rood. Het rondje is de vorm uit lettertype Amiri; vergelijk even met het boek.
- Duur ca. 99 s i.p.v. 45–60 s: 15 originele leesgedeelten/woorden + vaste Nederlandse tekst. Nederlandse tekst is al ingekort (zelfde inhoud). Kan verder korter door minder woorden te tonen.
- Scène 3/4: vingeranimatie is een eenvoudige tekening (open = klank, dicht = sukoon).
- Uitspraak van de knippen is niet door een mens beluisterd; alleen golfvorm + spraakherkenning.
- Latijnse klankhulpjes zijn weggelaten.

## Bronnen (`bron/`)
`maak_glyphs.py` (Arabische plaatjes via Edge, Amiri; sukoon rood via masker; letters blijven verbonden), `build_audio.py` (montage + `timeline.json`), `render_les09.py` (scènes, Pillow→FFmpeg), `nl/` George-clips (`nl/lang/` = eerste, langere versies), `boek-audio/`, `glyphs/`, `pagina-13.jpg`, `seg.json`/`seg.py`/`segtr.py` (knip-analyse).
```
cd bron; python maak_glyphs.py; python build_audio.py; python render_les09.py   # Edge, FFmpeg, Pillow, numpy, scipy
```
Niet gekoppeld aan de app (book-data.js / sw.js ongewijzigd, niets op main).

## v2 (feedback gebruiker, nog niet goedgekeurd en niet online)
- Beeldtekst: "Soekoen". Fathah, kasrah, dammah, soekoen en Koran in de Nederlandse zinnen vervangen door George op Arabische tekst (`bron/nl/ar_woord/`; knippunten in `build_audio.py`, `chk_knip.png`). Koran-opname (`koran-opname.mp3`) is nieuw en nog niet door de gebruiker beluisterd.
- Bladzijde met gecentreerde kop; in de woordscènes de hele bladzijde in eigen verhouding.
- Handjes zoals in les 6; scheidingslijn dikker.
- Vorige versie bewaard in `bron/v1/`.
