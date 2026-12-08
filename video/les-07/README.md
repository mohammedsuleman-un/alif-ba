# Les 7 – De kasrah (bladzijde 11) – instructievideo

Uitvoer: `les-07.mp4` (kopie van `uit/les-07-de-kasrah.mp4`), 1920×1080, 30 fps, H.264 + AAC. Voice-over los: `uit/voiceover.mp3`.
**Gekoppeld aan bladzijde 11 in de app (assets/video/les-07.mp4).

## Audio (alleen echte boekopnames voor Arabisch; geen AI-Arabisch)
Nederlands: ElevenLabs George (`JBFqnCBsd6RMkjVDRZzb`, `eleven_multilingual_v2`), 1,12× versneld (`bron/nl/s1..s7.mp3` = ruwe clips).
Arabisch (`bron/boek-audio/`, app-bestandsnamen):
| Onderdeel | Bestand |
|---|---|
| بِ تِ جِ (kasrah) | `H2-kasra-02 / 03 / 05` |
| بَ تَ جَ (fathah) | `H2-fatha-02 / 03 / 05` |
| عَلِمَ (lettergrepen + heel woord) | `Page7-01` (bladzijde 11, tegel 1) |
| سَمِعَ | `Page7-07` (tegel 7) |
| شَرِبَ | `Page7-13` (tegel 13) |
| عَمِلَ | `Page7-04` (tegel 4) |
De woordopnames bevatten zelf eerst de drie lettergrepen en daarna het hele woord; `build_audio.py` splitst alleen op de stiltes (te lange stiltes ingekort), er is niets uit een klank geknipt.
**Ontbreekt:** een originele opname van بِي (lange yaa) los. Die is stil gelaten (balk van 2 tellen loopt stil); er is geen vervangende uitspraak gemaakt.

## Bronnen (`bron/`)
`build_audio.py` (voice-over + `timeline.json`), `maak_glyphs.py` (Arabische plaatjes via Edge, lettertype Traditional Arabic Bold, ligaturen uit zodat letters los te markeren zijn en verbonden blijven), `render_les07.py` (scènes), `transcribe.py`, `pagina-11.jpg`.
Opnieuw maken: `python maak_glyphs.py; python build_audio.py; python render_les07.py` (Python met Pillow/numpy, FFmpeg, Edge).
