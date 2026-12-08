# Les 5 – Letters aan het einde na letters die NIET doorverbinden (bladzijde 9) – instructievideo

Uitvoer (`uit/`; kopie van de video ook als `les-05.mp4` in deze map):
- `les-05-letters-na-niet-verbindende.mp4` – 1920×1080, 30 fps, H.264 + AAC, ca. 72 s
- `voiceover.mp3` – Nederlandse zinnen met ElevenLabs-stem George (`JBFqnCBsd6RMkjVDRZzb`, `eleven_multilingual_v2`, 1,15× tempo, randstilte weggeknipt) + ORIGINELE Arabische boekopnames. Er is niets Arabisch door ElevenLabs gegenereerd.

## Gebruikte originele opnames (`bron/boek-audio/`, ongewijzigd behalve randstilte)
App-naam `Page<n-4>-<tegel>`; bladzijde 9 = Page5. Tegelnummers tellen van rechts naar links, rij voor rij.
| Onderdeel | Bestand | Bladzijde / tegel |
|---|---|---|
| alif, daal, dhaal, raa, zay, waaw | Page5-01, -08, -09, -10, -11, -26 | bladzijde 9, tegels van de letters |
| ٱلذَّنْبِ (ـب verbonden) | Page33-13 | bladzijde 37 |
| ٱقْتَرِبْ (ب los na ر) | Page29-05 | bladzijde 33 |
| ٱلنَّجْمِ (ـم verbonden) | Page33-15 | bladzijde 37 |
| ٱلْيَوْمَ (م los na و) | Page32-23 | bladzijde 36 |
| ٱلزَّيْتُونِ (ن los na و) | Page33-23 | bladzijde 37 |

## Afwijkingen van het script (let op!)
- **Voorbeeldwoorden:** كَتَبَ, بَابٌ, قَلَمٌ, كَرَمٌ, بَدَنٌ bestaan niet als losse woordopname in het boek (alle boekwoorden onderzocht met spraakherkenning). Vervangen door woorden mét originele opname (zie tabel). Bij scène 5 staat dus een **waaw** (niet een daal) vóór de laatste noen; de tekst in beeld zegt "waaw". حَسَنٌ staat alleen **stil** in beeld (ter vergelijking, ـن verbonden).
- **Duur ca. 72 s i.p.v. 45–60 s:** de voorgeschreven Nederlandse tekst is al ca. 50 s bij 1,15× tempo, plus 11 Arabische opnames en korte pauzes. Korter kan alleen door de tekst in te korten.
- De waaw (و) staat niet in het rood op de bladzijde; in beeld staat een toelichting dat hij erbij hoort. De bladzijde is niet aangepast.
- De bronpagina is 874 px breed: de inzoom op de rode letters is daardoor zacht.

## Bronnen (`bron/`)
- `maak_glyphs.py` – Arabische tekst (echte Unicode, Amiri = lettertype van de app, `fonts/`) → transparante PNG's via Edge; per letterdeel een kleurlaag, zodat letters verbonden blijven bij markeren.
- `build_audio.py` – monteert voice-over, schrijft `timeline.json` en `woorden.json`.
- `render_les05.py` – scènes/animaties (Pillow → FFmpeg). `pagina-09.jpg` = `pages/p-09.jpg`.
- `nl/` George-clips, `boek-audio/` originele opnames, `scan/` onderzoek (spraakherkenning) naar woordopnames.

## Opnieuw renderen
```
cd bron
python maak_glyphs.py ; python build_audio.py ; python render_les05.py   # of: --stil 20 33 voor losse beelden
```
Vereist: Python 3 met Pillow, numpy, scipy; FFmpeg; Microsoft Edge.

## Niet nagekeken
- Uitspraak van de Arabische clips alleen gecontroleerd met spraakherkenning (faster-whisper) en tegelvolgorde; niet door een mens beluisterd. Graag laten beluisteren.
- Het afspelen op een echt toestel en de synchronisatie zijn gecontroleerd op frames, niet op gehoor.
