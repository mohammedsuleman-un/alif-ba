# Les 2 – Letters aan het begin van een woord (pagina 6)

Uitvoer (`uit/`): `les-02-letters-aan-het-begin.mp4` (1920×1080, 30 fps, ca. 105 s), `voiceover.mp3`.

- Nederlands: ElevenLabs George (`JBFqnCBsd6RMkjVDRZzb`), stukken in `bron/nl/`.
- Arabisch (letters en woorden): uitsluitend originele boekopnames (`bron/boek-audio/`, = `audio/Page<n>-<tegel>.mp3`).
- Arabische tekst: echte tekst met tashkeel, als sprites gerenderd (Edge headless, Amiri) via `bron/maak_sprites.py`.
- Stappen: `maak_sprites.py` -> `maak_audio.py` (voice-over + tijdlijn.json) -> `render_les02.py` (`--stil T` voor één still).

Let op:
- Het boek heeft geen audio voor بَابٌ/تَمْرٌ/عَسَلٌ/وَلَدٌ; vervangen door بِذُنُوبِ, تَابَ, عَالِمُ, وَيَقُولُ.
- Duur ca. 105 s i.p.v. 45–60 s: NL-tekst alleen is al ca. 55 s en de boekwoorden duren 3,5–6 s elk.
