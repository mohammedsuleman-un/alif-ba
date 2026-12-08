# Les 4 – Letters aan het EINDE van een woord (bladzijde 8) – instructievideo

Uitvoer (`uit/`):
- `les-04-letters-aan-het-einde.mp4` – 1920×1080, 30 fps, H.264 + AAC, ca. 84 s
- `voiceover.mp3` – voice-over: Nederlandse zinnen met ElevenLabs-stem George (`JBFqnCBsd6RMkjVDRZzb`, `eleven_multilingual_v2`) + ORIGINELE Arabische boekopnames. Er is geen Arabisch door ElevenLabs gegenereerd.

## Gebruikte originele opnames (`bron/boek-audio/`, geknipt naar `bron/ar/`)
Let op: de app noemt audio `Page<n-4>-<tegel>` (bladzijde 5 = Page1). Bladzijde 8 = **Page4**.
| Onderdeel | Bestand | Knip |
|---|---|---|
| naam baa (ب) | Page4-02 | volledig |
| naam miem (م) | Page4-24 | volledig |
| naam 'ayn (ع) | Page4-18 | volledig |
| naam haa (ه) | Page4-27 | volledig |
| woord كُتُبٌ (kutubun) | Page21-14 (bladzijde 25, "فِيهَا كُتُبٌ قَيِّمَةٌ") | 1,42–2,00 s |
| woord الْقَلَمُ (al-qalamu) | Page38-15 (bladzijde 42) | 0,15–1,84 s |
| woord وَٱسْتَمِعْ (wastami') | Page29-30 (bladzijde 33) | volledig |
| woord ٱللَّهُ (Allahu) | Page24-01 (bladzijde 28) | 0,1–1,46 s |

**Afwijking van de gevraagde voorbeeldwoorden:** كَتَبَ, قَلَمٌ, سَمِعَ en وَجْهٌ komen als losse woorden niet in de boekopnames voor. Vervangen door woorden waarvan wél originele audio bestaat, waarin de letter echt aan het einde staat én aan de vorige letter vastzit: كُتُبٌ, الْقَلَمُ, وَٱسْتَمِعْ, ٱللَّهُ.

## Bronnen (`bron/`)
- `maak_glyphs.py` – Arabische tekst (echte Unicode, Amiri = lettertype van de app) → transparante PNG's via Edge (juiste verbinding en klinkertekens); laatste letter apart in goud, zodat de verbinding niet breekt.
- `build_audio.py` – monteert voice-over + `timeline.json` (tijdstip van elk onderdeel).
- `render_les04.py` – scènes/animaties (Pillow → FFmpeg). `pagina-08.jpg` = `pages/p-08.jpg`.
- `transcribe.py` – hulpmiddel (faster-whisper) om opnames te inventariseren/knippen.
- `nl/` – Nederlandse George-clips, `ar/` – geknipte Arabische clips, `glyphs/` – Arabische plaatjes.

## Opnieuw renderen
```
cd video/les-04/bron
python maak_glyphs.py      # Arabische plaatjes (Edge nodig)
python build_audio.py      # voice-over + timeline.json
python render_les04.py     # video (of: --stil 24.5 36.9  voor losse beelden)
```
Vereist: Python 3 met Pillow, numpy, scipy; FFmpeg; Microsoft Edge.

## Niet nagekeken / aandachtspunten
- Uitspraak van de Arabische knips is niet door een mens beluisterd; alleen gecontroleerd met spraakherkenning (faster-whisper) en de golfvorm. Graag even laten luisteren (vooral كُتُبٌ: korte knip, de lettergrepen zitten los van elkaar in de opname).
- Duur ca. 84 s i.p.v. 45–60 s: de voorgeschreven Nederlandse tekst alleen is al ca. 60 s bij natuurlijk tempo.
