# Les 1 – Het Arabische alfabet (instructievideo)

Uitvoer (`uit/`):
- `les-01-het-arabische-alfabet.mp4` – 1920×1080, 30 fps, H.264 + AAC, ca. 35 s
- `voiceover.mp3` – voice-over, samengesteld uit: Nederlandse zinnen met ElevenLabs-stem George (`JBFqnCBsd6RMkjVDRZzb`, model `eleven_multilingual_v2`), Arabische woorden (Assalaamoe alaikoem, Bismillah) met George op Arabische tekst met klinkertekens, en de letters baa/taa/thaa uit de boekopnames (`bron/boek-audio/`). De losse stukken staan in `bron/audio-onderdelen/` (nl-a/b/c, ar-1/2/3); aan elkaar gezet met FFmpeg (stilte weggeknipt, loudnorm, korte pauzes).

Bronnen (`bron/`):
- `pagina-05.jpg` – originele boekpagina (kopie van `pages/p-05.jpg`, 874×1241). Alle Arabische tekst in de video komt hieruit; er is geen Arabisch gegenereerd of getypt.
- `woordtijden.json` – woordtijden uit het voice-over (lokaal gemeten met faster-whisper)
- `render_les01.py` – renderer (Python + Pillow → FFmpeg)

## Opnieuw renderen
```
cd video/les-01/bron
python render_les01.py            # volledige video
python render_les01.py --stil 19.2   # één still op t=19,2 s naar uit/
```
Vereist: Python 3 met Pillow en numpy, FFmpeg/ffprobe in PATH.

## Hergebruik voor een volgende pagina
1. Nieuwe pagina in `bron/` zetten; voice-over genereren; woordtijden opnieuw meten (faster-whisper).
2. In `render_les01.py` aanpassen: `PAGE`/`AUDIO`, `T` (tegelcoördinaten uit `book-data.js`, fracties van de pagina), `DOTS` (puntpositities in paginapixels), de `T_*`-tijdconstanten, en de teksten in `panel()`.
3. Camerastanden staan in `cam()` als keyframes (cx, cy, zoom).

## Beperkingen
- De bronpagina is maar 874×1241 px; inzoomen tot 2,5× is dus iets zacht. Met een hoge-resolutiescan van de pagina wordt het scherper (alleen het bestand vervangen).
- Puntposities (`DOTS`) zijn handmatig ingemeten.
