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

## C. Arabisch (jongen en meisje; nog niet in de app, nog niet opgenomen)

Rustvorm zoals in de bestaande lijst: de laatste klinker van elke zin vervalt (sukoen). Alle zinnen moeten door een Arabisch moedertaalspreker worden nagekeken.

| id | Jongen | Meisje |
|---|---|---|
| find-word | <span dir="rtl" lang="ar">هَلْ تَسْتَطِيعُ أَنْ تَجِدَ الْكَلِمَةَ الصَّحِيحَةْ؟</span> | <span dir="rtl" lang="ar">هَلْ تَسْتَطِيعِينَ أَنْ تَجِدِي الْكَلِمَةَ الصَّحِيحَةْ؟</span> |
| world-2 | <span dir="rtl" lang="ar">الْعَالَمُ الثَّانِي: الْحَرَكَاتْ.</span> | <span dir="rtl" lang="ar">(zelfde)</span> |
| world-3 | <span dir="rtl" lang="ar">الْعَالَمُ الثَّالِثْ: الْمُدُودْ.</span> | <span dir="rtl" lang="ar">(zelfde)</span> |
| world-4 | <span dir="rtl" lang="ar">الْعَالَمُ الرَّابِعْ: جِبَالُ الصَّدَى.</span> | <span dir="rtl" lang="ar">(zelfde)</span> |
| world-5 | <span dir="rtl" lang="ar">الْعَالَمُ الْخَامِسْ: مَدِينَةُ النُّورْ.</span> | <span dir="rtl" lang="ar">(zelfde)</span> |
| world-6 | <span dir="rtl" lang="ar">الْعَالَمُ السَّادِسْ: غَابَةُ الضَّبَابْ.</span> | <span dir="rtl" lang="ar">(zelfde)</span> |
| world-7 | <span dir="rtl" lang="ar">الْعَالَمُ السَّابِعْ: سَمَاءُ النُّجُومْ.</span> | <span dir="rtl" lang="ar">(zelfde)</span> |
| world-8 | <span dir="rtl" lang="ar">الْعَالَمُ الثَّامِنْ: جَزِيرَةُ الشَّمْسِ وَالْقَمَرْ.</span> | <span dir="rtl" lang="ar">(zelfde)</span> |
| world-9 | <span dir="rtl" lang="ar">الْعَالَمُ التَّاسِعْ: مَكْتَبَةُ الْقُرْآنْ.</span> | <span dir="rtl" lang="ar">(zelfde)</span> |
| welcome-5 | <span dir="rtl" lang="ar">مَرْحَبًا بِكَ فِي مَدِينَةِ النُّورْ! هُنَا تَقْرَأُ كَلِمَاتٍ مِنَ الْكِتَابِ وَتَتَعَلَّمُ الْهَاءَ مَعَ وَاوٍ صَغِيرَةٍ أَوْ يَاءٍ صَغِيرَةْ.</span> | <span dir="rtl" lang="ar">مَرْحَبًا بِكِ فِي مَدِينَةِ النُّورْ! هُنَا تَقْرَئِينَ كَلِمَاتٍ مِنَ الْكِتَابِ وَتَتَعَلَّمِينَ الْهَاءَ مَعَ وَاوٍ صَغِيرَةٍ أَوْ يَاءٍ صَغِيرَةْ.</span> |
| welcome-6 | <span dir="rtl" lang="ar">مَرْحَبًا بِكَ فِي غَابَةِ الضَّبَابْ! هُنَا تَتَعَلَّمُ أَحْكَامَ النُّونِ: الْإِظْهَارَ وَالْإِدْغَامَ وَالْإِخْفَاءَ وَالْإِقْلَابْ.</span> | <span dir="rtl" lang="ar">مَرْحَبًا بِكِ فِي غَابَةِ الضَّبَابْ! هُنَا تَتَعَلَّمِينَ أَحْكَامَ النُّونِ: الْإِظْهَارَ وَالْإِدْغَامَ وَالْإِخْفَاءَ وَالْإِقْلَابْ.</span> |
| welcome-7 | <span dir="rtl" lang="ar">مَرْحَبًا بِكَ فِي سَمَاءِ النُّجُومْ! هُنَا تَتَعَلَّمُ الْأَلِفَ فِي أَوَّلِ الْكَلِمَةِ وَالْحُرُوفَ الْمُقَطَّعَةْ.</span> | <span dir="rtl" lang="ar">مَرْحَبًا بِكِ فِي سَمَاءِ النُّجُومْ! هُنَا تَتَعَلَّمِينَ الْأَلِفَ فِي أَوَّلِ الْكَلِمَةِ وَالْحُرُوفَ الْمُقَطَّعَةْ.</span> |
| welcome-8 | <span dir="rtl" lang="ar">مَرْحَبًا بِكَ فِي جَزِيرَةِ الشَّمْسِ وَالْقَمَرْ! هُنَا تَتَعَلَّمُ الْحُرُوفَ الشَّمْسِيَّةَ وَالْحُرُوفَ الْقَمَرِيَّةْ.</span> | <span dir="rtl" lang="ar">مَرْحَبًا بِكِ فِي جَزِيرَةِ الشَّمْسِ وَالْقَمَرْ! هُنَا تَتَعَلَّمِينَ الْحُرُوفَ الشَّمْسِيَّةَ وَالْحُرُوفَ الْقَمَرِيَّةْ.</span> |
| welcome-9 | <span dir="rtl" lang="ar">مَرْحَبًا بِكَ فِي مَكْتَبَةِ الْقُرْآنْ! هُنَا تَتَعَلَّمُ الْعَلَامَاتِ الَّتِي فِي الْقُرْآنْ.</span> | <span dir="rtl" lang="ar">مَرْحَبًا بِكِ فِي مَكْتَبَةِ الْقُرْآنْ! هُنَا تَتَعَلَّمِينَ الْعَلَامَاتِ الَّتِي فِي الْقُرْآنْ.</span> |
| quiz-how | <span dir="rtl" lang="ar">اِسْتَمِعْ جَيِّدًا وَاخْتَرِ الْجَوَابَ الصَّحِيحْ.</span> | <span dir="rtl" lang="ar">اِسْتَمِعِي جَيِّدًا وَاخْتَارِي الْجَوَابَ الصَّحِيحْ.</span> |
| memory-how | <span dir="rtl" lang="ar">اِلْمَسْ صَوْتًا وَاسْتَمِعْ، ثُمَّ اِلْمَسِ الْبِطَاقَةَ الَّتِي تُنَاسِبُهْ.</span> | <span dir="rtl" lang="ar">اِلْمَسِي صَوْتًا وَاسْتَمِعِي، ثُمَّ اِلْمَسِي الْبِطَاقَةَ الَّتِي تُنَاسِبُهْ.</span> |
| zoek-how | <span dir="rtl" lang="ar">اِلْمَسْ كُلَّ الْبِطَاقَاتِ الَّتِي تُنَاسِبُ الْقَاعِدَةْ.</span> | <span dir="rtl" lang="ar">اِلْمَسِي كُلَّ الْبِطَاقَاتِ الَّتِي تُنَاسِبُ الْقَاعِدَةْ.</span> |
| vloot-how | <span dir="rtl" lang="ar">اِسْتَمِعْ إِلَى الْكَلِمَةِ وَاِلْمَسِ الْقَارِبَ الَّذِي عَلَيْهِ الْبِطَاقَةُ الصَّحِيحَةْ.</span> | <span dir="rtl" lang="ar">اِسْتَمِعِي إِلَى الْكَلِمَةِ وَاِلْمَسِي الْقَارِبَ الَّذِي عَلَيْهِ الْبِطَاقَةُ الصَّحِيحَةْ.</span> |
| bridge-tiles-how | <span dir="rtl" lang="ar">أَكْمِلِ الصَّفَّ. ضَعِ الْبِطَاقَاتِ النَّاقِصَةَ عَلَى الْجِسْرْ.</span> | <span dir="rtl" lang="ar">أَكْمِلِي الصَّفَّ. ضَعِي الْبِطَاقَاتِ النَّاقِصَةَ عَلَى الْجِسْرْ.</span> |
| bubbles-how | <span dir="rtl" lang="ar">اِسْتَمِعْ وَأَصِبِ الْفُقَّاعَةَ الَّتِي عَلَيْهَا الْبِطَاقَةُ الصَّحِيحَةْ.</span> | <span dir="rtl" lang="ar">اِسْتَمِعِي وَأَصِيبِي الْفُقَّاعَةَ الَّتِي عَلَيْهَا الْبِطَاقَةُ الصَّحِيحَةْ.</span> |
| harbor-how | <span dir="rtl" lang="ar">اِسْتَمِعْ وَأَبْحِرْ إِلَى الرَّصِيفِ الَّذِي عَلَيْهِ الْبِطَاقَةُ الصَّحِيحَةْ.</span> | <span dir="rtl" lang="ar">اِسْتَمِعِي وَأَبْحِرِي إِلَى الرَّصِيفِ الَّذِي عَلَيْهِ الْبِطَاقَةُ الصَّحِيحَةْ.</span> |
| stones-how | <span dir="rtl" lang="ar">اِسْتَمِعْ وَاقْفِزْ عَلَى الْحَجَرِ الَّذِي عَلَيْهِ الْبِطَاقَةُ الصَّحِيحَةْ.</span> | <span dir="rtl" lang="ar">اِسْتَمِعِي وَاقْفِزِي عَلَى الْحَجَرِ الَّذِي عَلَيْهِ الْبِطَاقَةُ الصَّحِيحَةْ.</span> |
| slingshot-how-tiles | <span dir="rtl" lang="ar">اِسْحَبِ الْحَجَرَ إِلَى الْخَلْفِ ثُمَّ اُتْرُكْهْ. أَصِبِ الْفَانُوسَ الَّذِي عَلَيْهِ الْبِطَاقَةُ الصَّحِيحَةْ!</span> | <span dir="rtl" lang="ar">اِسْحَبِي الْحَجَرَ إِلَى الْخَلْفِ ثُمَّ اُتْرُكِيهْ. أَصِيبِي الْفَانُوسَ الَّذِي عَلَيْهِ الْبِطَاقَةُ الصَّحِيحَةْ!</span> |
| photo-how-tiles | <span dir="rtl" lang="ar">قَرِّبِ الصُّورَةَ وَصَوِّرِ الْبِطَاقَةَ الصَّحِيحَةْ.</span> | <span dir="rtl" lang="ar">قَرِّبِي الصُّورَةَ وَصَوِّرِي الْبِطَاقَةَ الصَّحِيحَةْ.</span> |
| diver-intro-tiles | <span dir="rtl" lang="ar">اِسْبَحْ إِلَى الْأَصْدَافِ وَخُذِ اللُّؤْلُؤَةَ الَّتِي عَلَيْهَا الْبِطَاقَةُ الصَّحِيحَةْ. أَحْضِرِ اللَّآلِئَ إِلَى الصَّدَفَةِ الْكَبِيرَةْ.</span> | <span dir="rtl" lang="ar">اِسْبَحِي إِلَى الْأَصْدَافِ وَخُذِي اللُّؤْلُؤَةَ الَّتِي عَلَيْهَا الْبِطَاقَةُ الصَّحِيحَةْ. أَحْضِرِي اللَّآلِئَ إِلَى الصَّدَفَةِ الْكَبِيرَةْ.</span> |
