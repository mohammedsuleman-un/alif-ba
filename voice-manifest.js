// Centraal spraak-manifest: stabiele instructie-IDs met hun tekst in de drie
// bedieningstalen (NL/EN/AR). Dit bestand is de ENIGE bron voor:
//   - de AudioManager in de browser (audio-manager.js), die er de audiopaden
//     uit afleidt: audio/instructions/<taal>/<id>.mp3
//   - het genereer-script scripts/generate-voiceovers.cjs (Node), dat leest
//     welke teksten nog een audiobestand nodig hebben.
//
// BELANGRIJK: dit gaat alleen over gesproken INSTRUCTIES/feedback van de app-
// bediening, niet over de Arabische leeruitspraak (letters/harakat/woorden).
// Die laatste blijft altijd Arabisch en wordt apart, door een kundige
// Arabischspreker, ingesproken — zie game-data.js (letterAudio).
//
// needsReview: true  → tekst nog laten controleren door een Arabisch moedertaal-
//   spreker vóór definitieve productie (uitspraak/harakat/toon).
// ar: null           → nog geen Arabische tekst beschikbaar; bewust leeg gelaten
//   in plaats van zelf te verzinnen. Vul aan met een native speaker.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.VOICE = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const instructions = {
    "welcome": {
      nl: "Assalamu alaikum! Klaar om Arabisch te leren?",
      en: "Assalamu alaikum! Ready to learn Arabic?",
      tr: "Selamün aleyküm! Arapça öğrenmeye hazır mısın?",
      ar: "السَّلَامُ عَلَيْكُمْ! هَلْ أَنْتَ مُسْتَعِدٌّ لِتَعَلُّمِ الْعَرَبِيَّةِ؟", arF: "السَّلَامُ عَلَيْكُمْ! هَلْ أَنْتِ مُسْتَعِدَّةْ لِتَعَلُّمِ الْعَرَبِيَّةْ؟", needsReview: true,
    },
    "lets-start": {
      nl: "Bismillah! We gaan beginnen.",
      en: "Bismillah! Let's begin.",
      tr: "Bismillah! Hadi başlayalım.",
      ar: "بِسْمِ اللهِ! هَيَّا نَبْدَأْ.", arF: "بِسْمِ اللهِ! هَيَّا نَبْدَأْ.", needsReview: true,
    },
    "listen": {
      nl: "Luister goed.",
      en: "Listen carefully.",
      tr: "İyi dinle.",
      ar: "اِسْتَمِعْ جَيِّدًا.", arF: "اِسْتَمِعِي جَيِّدَا.", needsReview: true,
    },
    "listen-again": {
      nl: "Luister nog een keer.",
      en: "Listen again.",
      tr: "Tekrar dinle.",
      ar: "اِسْتَمِعْ مَرَّةً أُخْرَى.", arF: "اِسْتَمِعِي مَرَّةً أُخْرَى.", needsReview: true,
    },
    "tap-audio": {
      nl: "Tik op de speaker om te luisteren.",
      en: "Tap the speaker to listen.",
      tr: "Dinlemek için hoparlöre dokun.",
      ar: "اُنْقُرْ عَلَى السَّمَّاعَةْ لِتَسْتَمِعْ.", arF: "اُنْقُرِي عَلَى السَّمَّاعَةْ لِتَسْتَمِعِي.", needsReview: true,
    },
    "choose-letter": {
      nl: "Kies de juiste letter.",
      en: "Choose the correct letter.",
      tr: "Doğru harfi seç.",
      ar: "اِخْتَرِ الْحَرْفَ الصَّحِيحَ.", arF: "اِخْتَارِي الْحَرْفَ الصَّحِيحْ.", needsReview: true,
    },
    "which-letter": {
      nl: "Welke letter hoor je?",
      en: "Which letter do you hear?",
      tr: "Hangi harfi duyuyorsun?",
      ar: "أَيَّ حَرْفٍ تَسْمَعُ؟", arF: "أَيَّ حَرْفٍ تَسْمَعِينْ؟", needsReview: true,
    },
    "find-letter": {
      nl: "Kun jij de juiste letter vinden?",
      en: "Can you find the correct letter?",
      tr: "Doğru harfi bulabilir misin?",
      ar: "هَلْ تَسْتَطِيعُ أَنْ تَجِدَ الْحَرْفَ الصَّحِيحَ؟", arF: "هَلْ تَسْتَطِيعِينَ أَنْ تَجِدِي الْحَرْفَ الصَّحِيحْ؟", needsReview: true,
    },
    "find-word": {
      nl: "Kun jij het juiste woord vinden?",
      en: "Can you find the correct word?",
      tr: "Doğru kelimeyi bulabilir misin?",
      ar: "هَلْ تَسْتَطِيعُ أَنْ تَجِدَ الْكَلِمَةَ الصَّحِيحَةَ؟", arF: "هَلْ تَسْتَطِيعِينَ أَنْ تَجِدِي الْكَلِمَةَ الصَّحِيحَةْ؟", needsReview: true,
    },
    "choose-sound": {
      nl: "Kies het juiste geluid.",
      en: "Choose the correct sound.",
      tr: "Doğru sesi seç.",
      ar: "اِخْتَرِ الصَّوْتَ الصَّحِيحَ.", arF: "اِخْتَارِي الصَّوْتَ الصَّحِيحْ.", needsReview: true,
    },
    "match": {
      nl: "Zoek wat bij elkaar hoort.",
      en: "Match the correct ones.",
      tr: "Birbirine uyanları eşleştir.",
      ar: "طَابِقِ الْمُتَشَابِهَاتْ.", arF: "طَابِقِي الْمُتَشَابِهَاتْ.", needsReview: true,
    },
    "choose-word": {
      nl: "Kies het juiste woord.",
      en: "Choose the correct word.",
      tr: "Doğru kelimeyi seç.",
      ar: "اِخْتَرِ الْكَلِمَةَ الصَّحِيحَةَ.", arF: "اِخْتَارِي الْكَلِمَةَ الصَّحِيحَةْ.", needsReview: true,
    },
    "which-word": {
      nl: "Welk woord hoor je?",
      en: "Which word do you hear?",
      tr: "Hangi kelimeyi duyuyorsun?",
      ar: "أَيَّ كَلِمَةٍ تَسْمَعُ؟", arF: "أَيَّ كَلِمَةٍ تَسْمَعِينْ؟", needsReview: true,
    },
    "build-word": {
      nl: "Maak het woord.",
      en: "Build the word.",
      tr: "Kelimeyi oluştur.",
      ar: "كَوِّنِ الْكَلِمَةَ.", arF: "كَوِّنِي الْكَلِمَةْ.", needsReview: true,
    },
    "missing-letter": {
      nl: "Welke letter ontbreekt?",
      en: "Which letter is missing?",
      tr: "Hangi harf eksik?",
      ar: "أَيُّ حَرْفٍ نَاقِصٌ؟", arF: "أَيُّ حَرْفٍ نَاقِصٌ؟", needsReview: true,
    },
    "your-turn": {
      nl: "Nu jij!",
      en: "Your turn!",
      tr: "Sıra sende!",
      ar: "الآنَ دَوْرُكَ!", arF: "الْآنَ دَوْرُكِ!", needsReview: true,
    },
    "correct-01": { nl: "MashaAllah!", en: "MashaAllah!", tr: "MaşaAllah!", ar: "مَا شَاءَ اللهُ!", arF: "مَا شَاءَ اللهُ!", needsReview: true },
    "correct-02": { nl: "Heel goed!", en: "Very good!", tr: "Çok iyi!", ar: "أَحْسَنْتَ!", arF: "أَحْسَنْتِ!", needsReview: true },
    "correct-03": { nl: "Goed gedaan!", en: "Well done!", tr: "Aferin sana!", ar: "أَحْسَنْتَ صُنْعًا!", arF: "أَحْسَنْتِ صُنْعَا!", needsReview: true },
    "correct-04": { nl: "Dat klopt!", en: "That's correct!", tr: "Bu doğru!", ar: "إِجَابَةٌ صَحِيحَةٌ!", arF: "إِجَابَةٌ صَحِيحَةٌ!", needsReview: true },
    "correct-05": { nl: "Super!", en: "Great job!", tr: "Harika iş!", ar: "رَائِعٌ!", arF: "رَائِعَةْ!", needsReview: true },
    "correct-06": { nl: "MashaAllah, ga zo door!", en: "MashaAllah, keep going!", tr: "MaşaAllah, böyle devam et!", ar: "مَا شَاءَ اللهُ، وَاصِلْ!", arF: "مَا شَاءَ اللَّهْ، وَاصِلِي!", needsReview: true },
    "retry-01": { nl: "Bijna! Probeer het nog een keer.", en: "Almost! Try again.", tr: "Neredeyse! Tekrar dene.", ar: "أَوْشَكْتَ! حَاوِلْ مَرَّةً أُخْرَى.", arF: "أَوْشَكْتِ! حَاوِلِي مَرَّةً أُخْرَى.", needsReview: true },
    "retry-02": { nl: "Goed geprobeerd! Luister nog eens.", en: "Good try! Listen again.", tr: "Güzel denemeydi! Tekrar dinle.", ar: "مُحَاوَلَةٌ جَيِّدَةٌ! اِسْتَمِعْ مَرَّةً أُخْرَى.", arF: "مُحَاوَلَةٌ جَيِّدَةْ! اِسْتَمِعِي مَرَّةً أُخْرَى.", needsReview: true },
    "retry-03": { nl: "Probeer het nog eens.", en: "Try one more time.", tr: "Bir kez daha dene.", ar: "حَاوِلْ مَرَّةً أُخْرَى.", arF: "حَاوِلِي مَرَّةً أُخْرَى.", needsReview: true },
    "hint": {
      nl: "Hier is een kleine hint.",
      en: "Here's a little hint.",
      tr: "İşte küçük bir ipucu.",
      ar: "هَذِهِ تَلْمِيحَةٌ صَغِيرَةْ.", arF: "هَذِهِ تَلْمِيحَةٌ صَغِيرَةْ.", needsReview: true,
    },
    "level-start": { nl: "Klaar? Daar gaan we!", en: "Ready? Let's go!", tr: "Hazır mısın? Hadi başlayalım!", ar: "هَلْ أَنْتَ مُسْتَعِدٌّ؟ هَيَّا بِنَا!", arF: "هَلْ أَنْتِ مُسْتَعِدَّةْ؟ هَيَّا بِنَا!", needsReview: true },
    "halfway": {
      nl: "Je bent al op de helft!",
      en: "You're halfway there!",
      tr: "Yarı yoldasın!",
      ar: "وَصَلْتَ إِلَى النِّصْفْ!", arF: "وَصَلْتِ إِلَى النِّصْفْ!", needsReview: true,
    },
    "last-question": { nl: "Nog één vraag!", en: "One more question!", tr: "Son bir soru!", ar: "سُؤَالٌ وَاحِدٌ فَقَطْ!", arF: "سُؤَالٌ وَاحِدٌ فَقَطْ!", needsReview: true },
    "level-complete": { nl: "MashaAllah! Je hebt het level gehaald!", en: "MashaAllah! You completed the level!", tr: "MaşaAllah! Seviyeyi tamamladın!", ar: "مَا شَاءَ اللهُ! أَكْمَلْتَ الْمُسْتَوَى!", arF: "مَا شَاءَ اللَّهْ! أَكْمَلْتِ الْمُسْتَوَى!", needsReview: true },
    "three-stars": { nl: "MashaAllah! Drie sterren!", en: "MashaAllah! Three stars!", tr: "MaşaAllah! Üç yıldız!", ar: "مَا شَاءَ اللهُ! ثَلَاثُ نُجُومٍ!", arF: "مَا شَاءَ اللهُ! ثَلَاثُ نُجُومٍ!", needsReview: true },
    "new-level": { nl: "Je hebt een nieuw level vrijgespeeld!", en: "You unlocked a new level!", tr: "Yeni bir seviyenin kilidini açtın!", ar: "لَقَدْ فَتَحْتَ مُسْتَوًى جَدِيدًا!", arF: "لَقَدْ فَتَحْتِ مُسْتَوًى جَدِيدَا!", needsReview: true },
    "new-badge": {
      nl: "Je hebt een nieuwe badge verdiend!",
      en: "You earned a new badge!",
      tr: "Yeni bir rozet kazandın!",
      ar: "لَقَدْ كَسَبْتَ وِسَامَا جَدِيدَا!", arF: "لَقَدْ كَسَبْتِ وِسَامَا جَدِيدَا!", needsReview: true,
    },
    "world-complete": { nl: "MashaAllah! Je hebt deze wereld voltooid!", en: "MashaAllah! You completed this world!", tr: "MaşaAllah! Bu dünyayı tamamladın!", ar: "مَا شَاءَ اللهُ! أَكْمَلْتَ هَذَا الْعَالَمَ!", arF: "مَا شَاءَ اللَّهْ! أَكْمَلْتِ هَذَا الْعَالَمْ!", needsReview: true },
    "continue": { nl: "Klaar voor het volgende level?", en: "Ready for the next level?", tr: "Sonraki seviyeye hazır mısın?", ar: "هَلْ أَنْتَ مُسْتَعِدٌّ لِلْمُسْتَوَى التَّالِي؟", arF: "هَلْ أَنْتِ مُسْتَعِدَّةْ لِلْمُسْتَوَى التَّالِي؟", needsReview: true },
    "map-choose": { nl: "Kies een wereld!", en: "Choose a world!", tr: "Bir dünya seç!", ar: "اِخْتَرْ عَالَمَا!", arF: "اِخْتَارِي عَالَمَا!", needsReview: true },
    "world-1": { nl: "Wereld één: de Arabische letters.", en: "World one: the Arabic letters.", tr: "Dünya bir: Arap harfleri.", ar: "الْعَالَمُ الْأَوَّلْ: الْحُرُوفُ الْعَرَبِيَّةْ.", arF: "الْعَالَمُ الْأَوَّلْ: الْحُرُوفُ الْعَرَبِيَّةْ.", needsReview: true },
    "world-2": { nl: "Wereld twee: de klinkertekens.", en: "World two: the vowel marks.", tr: "Dünya iki: Harekeler.", ar: "الْعَالَمُ الثَّانِي: الْحَرَكَاتْ.", arF: "الْعَالَمُ الثَّانِي: الْحَرَكَاتْ.", needsReview: true },
    "world-3": { nl: "Wereld drie: de lange klinkers.", en: "World three: the long vowels.", tr: "Dünya üç: Med harfleri.", ar: "الْعَالَمُ الثَّالِثْ: الْمُدُودْ.", arF: "الْعَالَمُ الثَّالِثْ: الْمُدُودْ.", needsReview: true },
    "world-4": { nl: "Wereld vier: de echo-bergen.", en: "World four: the echo mountains.", tr: "Dünya dört: Yankı dağları.", ar: "الْعَالَمُ الرَّابِعْ: جِبَالُ الصَّدَى.", arF: "الْعَالَمُ الرَّابِعْ: جِبَالُ الصَّدَى.", needsReview: true },
    "world-5": { nl: "Wereld vijf: de lichtstad.", en: "World five: the city of light.", tr: "Dünya beş: Nur şehri.", ar: "الْعَالَمُ الْخَامِسْ: مَدِينَةُ النُّورْ.", arF: "الْعَالَمُ الْخَامِسْ: مَدِينَةُ النُّورْ.", needsReview: true },
    "world-6": { nl: "Wereld zes: het mistbos.", en: "World six: the misty forest.", tr: "Dünya altı: Sisli orman.", ar: "الْعَالَمُ السَّادِسْ: غَابَةُ الضَّبَابْ.", arF: "الْعَالَمُ السَّادِسْ: غَابَةُ الضَّبَابْ.", needsReview: true },
    "world-7": { nl: "Wereld zeven: de sterrenhemel.", en: "World seven: the starry sky.", tr: "Dünya yedi: Yıldızlı gökyüzü.", ar: "الْعَالَمُ السَّابِعْ: سَمَاءُ النُّجُومْ.", arF: "الْعَالَمُ السَّابِعْ: سَمَاءُ النُّجُومْ.", needsReview: true },
    "world-8": { nl: "Wereld acht: het zon- en maaneiland.", en: "World eight: the sun and moon island.", tr: "Dünya sekiz: Güneş ve ay adası.", ar: "الْعَالَمُ الثَّامِنْ: جَزِيرَةُ الشَّمْسِ وَالْقَمَرْ.", arF: "الْعَالَمُ الثَّامِنْ: جَزِيرَةُ الشَّمْسِ وَالْقَمَرْ.", needsReview: true },
    "world-9": { nl: "Wereld negen: de koranbibliotheek.", en: "World nine: the Qur'an library.", tr: "Dünya dokuz: Kur'an kütüphanesi.", ar: "الْعَالَمُ التَّاسِعْ: مَكْتَبَةُ الْقُرْآنْ.", arF: "الْعَالَمُ التَّاسِعْ: مَكْتَبَةُ الْقُرْآنْ.", needsReview: true },
    "world-map-start": { nl: "Tik op jouw niveau om te beginnen.", en: "Tap your level to start.", tr: "Başlamak için seviyene dokun.", ar: "اِلْمَسْ مُسْتَوَاكْ لِتَبْدَأْ.", arF: "اِلْمَسِي مُسْتَوَاكِ لِتَبْدَئِي.", needsReview: true },
    "level-choose": { nl: "Leer de letters, of speel een spel!", en: "Learn the letters, or play a game!", tr: "Harfleri öğren ya da bir oyun oyna!", ar: "تَعَلَّمِ الْحُرُوفَ، أَوِ الْعَبْ لُعْبَةْ!", arF: "تَعَلَّمِي الْحُرُوفَ، أَوِ الْعَبِي لُعْبَةْ!", needsReview: true },
    "slingshot-how": { nl: "Trek de steen naar achteren en laat los. Raak de lantaarn met de goede letter!", en: "Pull the stone back and let go. Hit the lantern with the right letter!", tr: "Taşı geri çek ve bırak. Doğru harfli feneri vur!", ar: "اِسْحَبِ الْحَجَرَ إِلَى الْخَلْفْ ثُمَّ أَفْلِتْهْ. أَصِبِ الْفَانُوسَ الَّذِي عَلَيْهِ الْحَرْفُ الصَّحِيحْ!", arF: "اِسْحَبِي الْحَجَرَ إِلَى الْخَلْفْ ثُمَّ أَفْلِتِيهْ. أَصِيبِي الْفَانُوسَ الَّذِي عَلَيْهِ الْحَرْفُ الصَّحِيحْ!", needsReview: true },
    "photo-how": { nl: "Zoom in en maak een foto van de goede letter.", en: "Zoom in and take a photo of the right letter.", tr: "Yakınlaştır ve doğru harfin fotoğrafını çek.", ar: "قَرِّبِ الصُّورَةَ وَالْتَقِطْ صُورَةً لِلْحَرْفِ الصَّحِيحْ.", arF: "قَرِّبِي الصُّورَةَ وَالْتَقِطِي صُورَةً لِلْحَرْفِ الصَّحِيحْ.", needsReview: true },
    "diver-intro": { nl: "Zwem naar de schelpen en pak de parel met de goede letter. Breng de parels naar de grote schelp.", en: "Swim to the shells and take the pearl with the right letter. Bring the pearls to the big shell.", tr: "Deniz kabuklarına yüz ve doğru harfli incileri al. İncileri büyük kabuğa götür.", ar: "اِسْبَحْ إِلَى الْأَصْدَافْ وَخُذِ اللُّؤْلُؤَةَ الَّتِي عَلَيْهَا الْحَرْفُ الصَّحِيحْ. ثُمَّ خُذِ اللَّآلِئَ إِلَى الصَّدَفَةِ الْكَبِيرَةْ.", arF: "اِسْبَحِي إِلَى الْأَصْدَافْ وَخُذِي اللُّؤْلُؤَةَ الَّتِي عَلَيْهَا الْحَرْفُ الصَّحِيحْ. ثُمَّ خُذِي اللَّآلِئَ إِلَى الصَّدَفَةِ الْكَبِيرَةْ.", needsReview: true },
    "diver-hand": { nl: "Zwem naar de grote schelp en geef de parels door.", en: "Swim to the big shell and hand over the pearls.", tr: "Büyük kabuğa yüz ve incileri ver.", ar: "اِسْبَحْ إِلَى الصَّدَفَةِ الْكَبِيرَةْ وَسَلِّمْهَا اللَّآلِئْ.", arF: "اِسْبَحِي إِلَى الصَّدَفَةِ الْكَبِيرَةْ وَسَلِّمِيهَا اللَّآلِئْ.", needsReview: true },
    "diver-chest": { nl: "Je krijgt een sleutel. Open de kist!", en: "You get a key. Open the chest!", tr: "Bir anahtar alıyorsun. Sandığı aç!", ar: "سَتَحْصُلُ عَلَى مِفْتَاحْ. اِفْتَحِ الصُّنْدُوقْ!", arF: "سَتَحْصُلِينَ عَلَى مِفْتَاحْ. اِفْتَحِي الصُّنْدُوقْ!", needsReview: true },
    "bridge-how": { nl: "Maak de rij letters af. Sleep de goede plank naar de lege plek.", en: "Finish the row of letters. Drag the right plank to the empty spot.", tr: "Harf sırasını tamamla. Doğru tahtayı boş yere sürükle.", ar: "أَكْمِلْ صَفَّ الْحُرُوفْ. اِسْحَبِ اللَّوْحَ الصَّحِيحَ إِلَى الْمَكَانِ الْفَارِغْ.", arF: "أَكْمِلِي صَفَّ الْحُرُوفْ. اِسْحَبِي اللَّوْحَ الصَّحِيحَ إِلَى الْمَكَانِ الْفَارِغْ.", needsReview: true },
    "welcome-5": { nl: "Welkom in de lichtstad! Hier lees je woorden uit het boek en leer je de haa met een kleine waaw of yaa.", en: "Welcome to the city of light! Here you read words from the book and learn the ha with a small waw or ya.", tr: "Nur şehrine hoş geldin! Burada kitaptaki kelimeleri okuyacak ve küçük vav veya küçük ye ile gelen ha'yı öğreneceksin.", ar: "مَرْحَبًا بِكَ فِي مَدِينَةِ النُّورْ! هُنَا تَقْرَأُ كَلِمَاتٍ مِنَ الْكِتَابِ وَتَتَعَلَّمُ الْهَاءَ مَعَ وَاوٍ صَغِيرَةٍ أَوْ يَاءٍ صَغِيرَةْ.", arF: "مَرْحَبًا بِكِ فِي مَدِينَةِ النُّورْ! هُنَا تَقْرَئِينَ كَلِمَاتٍ مِنَ الْكِتَابِ وَتَتَعَلَّمِينَ الْهَاءَ مَعَ وَاوٍ صَغِيرَةٍ أَوْ يَاءٍ صَغِيرَةْ.", needsReview: true },
    "welcome-6": { nl: "Welkom in het mistbos! Hier leer je de regels van de noen: izhaar, idghaam, ikhfaa en iqlaab.", en: "Welcome to the misty forest! Here you learn the rules of the noon: izhar, idgham, ikhfa and iqlab.", tr: "Sisli ormana hoş geldin! Burada nun kurallarını öğreneceksin: izhar, idğam, ihfa ve iklab.", ar: "مَرْحَبًا بِكَ فِي غَابَةِ الضَّبَابْ! هُنَا تَتَعَلَّمُ أَحْكَامَ النُّونِ: الْإِظْهَارَ وَالْإِدْغَامَ وَالْإِخْفَاءَ وَالْإِقْلَابْ.", arF: "مَرْحَبًا بِكِ فِي غَابَةِ الضَّبَابْ! هُنَا تَتَعَلَّمِينَ أَحْكَامَ النُّونِ: الْإِظْهَارَ وَالْإِدْغَامَ وَالْإِخْفَاءَ وَالْإِقْلَابْ.", needsReview: true },
    "welcome-7": { nl: "Welkom bij de sterrenhemel! Hier leer je de alif aan het begin van een woord en de losse letters.", en: "Welcome to the starry sky! Here you learn the alif at the start of a word and the disconnected letters.", tr: "Yıldızlı gökyüzüne hoş geldin! Burada kelimenin başındaki elifi ve mukattaa harflerini öğreneceksin.", ar: "مَرْحَبًا بِكَ فِي سَمَاءِ النُّجُومْ! هُنَا تَتَعَلَّمُ الْأَلِفَ فِي أَوَّلِ الْكَلِمَةِ وَالْحُرُوفَ الْمُقَطَّعَةْ.", arF: "مَرْحَبًا بِكِ فِي سَمَاءِ النُّجُومْ! هُنَا تَتَعَلَّمِينَ الْأَلِفَ فِي أَوَّلِ الْكَلِمَةِ وَالْحُرُوفَ الْمُقَطَّعَةْ.", needsReview: true },
    "welcome-8": { nl: "Welkom op het zon- en maaneiland! Hier leer je de zonletters en de maanletters.", en: "Welcome to the sun and moon island! Here you learn the sun letters and the moon letters.", tr: "Güneş ve ay adasına hoş geldin! Burada güneş harflerini ve ay harflerini öğreneceksin.", ar: "مَرْحَبًا بِكَ فِي جَزِيرَةِ الشَّمْسِ وَالْقَمَرْ! هُنَا تَتَعَلَّمُ الْحُرُوفَ الشَّمْسِيَّةَ وَالْحُرُوفَ الْقَمَرِيَّةْ.", arF: "مَرْحَبًا بِكِ فِي جَزِيرَةِ الشَّمْسِ وَالْقَمَرْ! هُنَا تَتَعَلَّمِينَ الْحُرُوفَ الشَّمْسِيَّةَ وَالْحُرُوفَ الْقَمَرِيَّةْ.", needsReview: true },
    "welcome-9": { nl: "Welkom in de koranbibliotheek! Hier leer je de tekens die in de Koran staan.", en: "Welcome to the Qur'an library! Here you learn the signs that appear in the Qur'an.", tr: "Kur'an kütüphanesine hoş geldin! Burada Kur'an'da bulunan işaretleri öğreneceksin.", ar: "مَرْحَبًا بِكَ فِي مَكْتَبَةِ الْقُرْآنْ! هُنَا تَتَعَلَّمُ الْعَلَامَاتِ الَّتِي فِي الْقُرْآنْ.", arF: "مَرْحَبًا بِكِ فِي مَكْتَبَةِ الْقُرْآنْ! هُنَا تَتَعَلَّمِينَ الْعَلَامَاتِ الَّتِي فِي الْقُرْآنْ.", needsReview: true },
    "quiz-how": { nl: "Luister goed en kies het juiste antwoord.", en: "Listen carefully and choose the right answer.", tr: "İyi dinle ve doğru cevabı seç.", ar: "اِسْتَمِعْ جَيِّدًا وَاخْتَرِ الْجَوَابَ الصَّحِيحْ.", arF: "اِسْتَمِعِي جَيِّدًا وَاخْتَارِي الْجَوَابَ الصَّحِيحْ.", needsReview: true },
    "memory-how": { nl: "Tik een geluid, luister, en tik dan het vakje dat erbij hoort.", en: "Tap a sound, listen, and then tap the card that goes with it.", tr: "Bir sese dokun, dinle, sonra ona uyan karta dokun.", ar: "اِلْمَسْ صَوْتًا وَاسْتَمِعْ، ثُمَّ اِلْمَسِ الْبِطَاقَةَ الَّتِي تُنَاسِبُهْ.", arF: "اِلْمَسِي صَوْتًا وَاسْتَمِعِي، ثُمَّ اِلْمَسِي الْبِطَاقَةَ الَّتِي تُنَاسِبُهْ.", needsReview: true },
    "zoek-how": { nl: "Tik alle vakjes die bij de regel horen.", en: "Tap all the cards that go with the rule.", tr: "Kurala uyan tüm kartlara dokun.", ar: "اِلْمَسْ كُلَّ الْبِطَاقَاتِ الَّتِي تُنَاسِبُ الْقَاعِدَةْ.", arF: "اِلْمَسِي كُلَّ الْبِطَاقَاتِ الَّتِي تُنَاسِبُ الْقَاعِدَةْ.", needsReview: true },
    "vloot-how": { nl: "Luister naar het woord en tik het bootje met het goede vakje.", en: "Listen to the word and tap the boat with the right card.", tr: "Kelimeyi dinle ve doğru kartın olduğu tekneye dokun.", ar: "اِسْتَمِعْ إِلَى الْكَلِمَةِ وَاِلْمَسِ الْقَارِبَ الَّذِي عَلَيْهِ الْبِطَاقَةُ الصَّحِيحَةْ.", arF: "اِسْتَمِعِي إِلَى الْكَلِمَةِ وَاِلْمَسِي الْقَارِبَ الَّذِي عَلَيْهِ الْبِطَاقَةُ الصَّحِيحَةْ.", needsReview: true },
    "bridge-tiles-how": { nl: "Maak de rij af. Zet de ontbrekende vakjes op de brug.", en: "Finish the row. Put the missing cards on the bridge.", tr: "Sırayı tamamla. Eksik kartları köprüye koy.", ar: "أَكْمِلِ الصَّفَّ. ضَعِ الْبِطَاقَاتِ النَّاقِصَةَ عَلَى الْجِسْرْ.", arF: "أَكْمِلِي الصَّفَّ. ضَعِي الْبِطَاقَاتِ النَّاقِصَةَ عَلَى الْجِسْرْ.", needsReview: true },
    "bubbles-how": { nl: "Luister en schiet de bel met het goede vakje.", en: "Listen and shoot the bubble with the right card.", tr: "Dinle ve doğru kartın olduğu balona at.", ar: "اِسْتَمِعْ وَأَصِبِ الْفُقَّاعَةَ الَّتِي عَلَيْهَا الْبِطَاقَةُ الصَّحِيحَةْ.", arF: "اِسْتَمِعِي وَأَصِيبِي الْفُقَّاعَةَ الَّتِي عَلَيْهَا الْبِطَاقَةُ الصَّحِيحَةْ.", needsReview: true },
    "harbor-how": { nl: "Luister en vaar naar de steiger met het goede vakje.", en: "Listen and sail to the pier with the right card.", tr: "Dinle ve doğru kartın olduğu iskeleye yüz.", ar: "اِسْتَمِعْ وَأَبْحِرْ إِلَى الرَّصِيفِ الَّذِي عَلَيْهِ الْبِطَاقَةُ الصَّحِيحَةْ.", arF: "اِسْتَمِعِي وَأَبْحِرِي إِلَى الرَّصِيفِ الَّذِي عَلَيْهِ الْبِطَاقَةُ الصَّحِيحَةْ.", needsReview: true },
    "stones-how": { nl: "Luister en spring op de steen met het goede vakje.", en: "Listen and jump onto the stone with the right card.", tr: "Dinle ve doğru kartın olduğu taşa zıpla.", ar: "اِسْتَمِعْ وَاقْفِزْ عَلَى الْحَجَرِ الَّذِي عَلَيْهِ الْبِطَاقَةُ الصَّحِيحَةْ.", arF: "اِسْتَمِعِي وَاقْفِزِي عَلَى الْحَجَرِ الَّذِي عَلَيْهِ الْبِطَاقَةُ الصَّحِيحَةْ.", needsReview: true },
    "slingshot-how-tiles": { nl: "Trek de steen naar achteren en laat los. Raak de lantaarn met het goede vakje!", en: "Pull the stone back and let go. Hit the lantern with the right card!", tr: "Taşı geri çek ve bırak. Doğru kartın olduğu fenere vur!", ar: "اِسْحَبِ الْحَجَرَ إِلَى الْخَلْفِ ثُمَّ اُتْرُكْهْ. أَصِبِ الْفَانُوسَ الَّذِي عَلَيْهِ الْبِطَاقَةُ الصَّحِيحَةْ!", arF: "اِسْحَبِي الْحَجَرَ إِلَى الْخَلْفِ ثُمَّ اُتْرُكِيهْ. أَصِيبِي الْفَانُوسَ الَّذِي عَلَيْهِ الْبِطَاقَةُ الصَّحِيحَةْ!", needsReview: true },
    "photo-how-tiles": { nl: "Zoom in en maak een foto van het goede vakje.", en: "Zoom in and take a photo of the right card.", tr: "Yakınlaştır ve doğru kartın fotoğrafını çek.", ar: "قَرِّبِ الصُّورَةَ وَصَوِّرِ الْبِطَاقَةَ الصَّحِيحَةْ.", arF: "قَرِّبِي الصُّورَةَ وَصَوِّرِي الْبِطَاقَةَ الصَّحِيحَةْ.", needsReview: true },
    "diver-intro-tiles": { nl: "Zwem naar de schelpen en pak de parel met het goede vakje. Breng de parels naar de grote schelp.", en: "Swim to the shells and take the pearl with the right card. Bring the pearls to the big shell.", tr: "Deniz kabuklarına yüz ve doğru kartın olduğu incisini al. İncileri büyük kabuğa götür.", ar: "اِسْبَحْ إِلَى الْأَصْدَافِ وَخُذِ اللُّؤْلُؤَةَ الَّتِي عَلَيْهَا الْبِطَاقَةُ الصَّحِيحَةْ. أَحْضِرِ اللَّآلِئَ إِلَى الصَّدَفَةِ الْكَبِيرَةْ.", arF: "اِسْبَحِي إِلَى الْأَصْدَافِ وَخُذِي اللُّؤْلُؤَةَ الَّتِي عَلَيْهَا الْبِطَاقَةُ الصَّحِيحَةْ. أَحْضِرِي اللَّآلِئَ إِلَى الصَّدَفَةِ الْكَبِيرَةْ.", needsReview: true },
    "game-unlocked": { nl: "Geweldig! Je hebt een nieuw spel verdiend!", en: "Great! You earned a new game!", tr: "Harika! Yeni bir oyun kazandın!", ar: "رَائِعْ! لَقَدْ كَسَبْتَ لُعْبَةً جَدِيدَةْ!", arF: "رَائِعْ! لَقَدْ كَسَبْتِ لُعْبَةً جَدِيدَةْ!", needsReview: true },
  };

  return { instructions };
});
