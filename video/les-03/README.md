# Les 3 – Letters in het midden van een woord (bladzijde 7) – instructievideo

Uitvoer (`uit/`): `les-03-letters-in-het-midden.mp4` (1920x1080, 30 fps, H.264+AAC, ca. 81 s), `voiceover.mp3`, `tijden.json`/`cues.json` (tijden van alle fragmenten).

Opbouw: Nederlandse zinnen = ElevenLabs George (`JBFqnCBsd6RMkjVDRZzb`, eleven_multilingual_v2), losse bestanden in `bron/nl/`.
Arabisch = ORIGINELE boekopnames: letternamen uit `audio/Page5-02/03/18/27.mp3` (baa, taa, ayn, haa). Er is geen Arabisch gegenereerd.
Arabische tekst = echte tekst (Amiri, RTL, klinkertekens) via Edge naar PNG-lagen (`bron/arabisch/`), niet getypt in een afbeelding.

## Open punt: voorbeeldwoorden zonder audio
Voor جَبَلٌ, كَتَبَ, لَعِبَ en نَهَرٌ is geen originele opname gevonden; ze staan stil in beeld. De opnames `Page6`–`Page9` zijn leesoefeningen (lettergrepen + woord) zonder directe koppeling aan de middenvormen. Een grove automatische scan (Whisper) gaf kandidaten, onbevestigd en zonder zekere klinkertekens, bijv. Page8-02 (ku-ti-ba, ت in het midden). Een moedertaalspreker moet beslissen. Woord vervangen: `bron/woorden.json` (audio, start, end) en `python bron/maak_voiceover.py`, daarna `python bron/render_les03.py`.

## Opnieuw bouwen
```
cd video/les-03/bron
python maak_arabisch.py        # alleen nodig bij andere woorden/letters (Edge)
python maak_voiceover.py       # voice-over + tijden
python render_les03.py         # video (of --stil T [T..] voor stills)
```
Vereist: Python met Pillow, numpy, scipy; FFmpeg; Microsoft Edge.
