# Moodleslayer

Egy rejtett Google Chrome bővítmény (extension), amely a DeepSeek AI segítségével a háttérben, észrevétlenül oldja meg és tölti ki a Moodle teszteket. 

## 🚀 Funkciók és Gyorsbillentyűk

A bővítmény a billentyűzet gombjaival vezérelhető a tesztírás közben:

*   **`0` - Teljes leállítás:** Kikapcsolja a szkriptet és eltünteti a keresőmezőt.
*   **`1` - Készenléti (Láthatatlan) mód:** Bekapcsolja a rendszert, de a felületen semmi nem jelenik meg. Nem csúsznak el a Moodle gombjai és teljesen észrevétlen marad.
*   **`2` - Kézi mód (Szövegmező):** Megjelenít egy beviteli mezőt az oldal tetején. Ide beírhatsz egy egyedi kérdést, és az `Enter` lenyomására az AI visszaadja a választ a mezőben.
*   **`3` - "Slayer" (Automata) mód:** A háttérben, láthatatlanul beolvassa az aktuális Moodle kérdést és a válaszlehetőségeket. Elküldi a DeepSeek AI-nak, majd a kapott válasz alapján **automatikusan bejelöli a helyes rádiógombot/checkboxot**, vagy beírja a szöveget a válaszmezőbe.

## ⚙️ Telepítés (Chrome Fejlesztői mód)

Mivel ez egy egyedi szkript, a Chrome Web Store helyett manuálisan kell hozzáadni a böngészőhöz:

1.  Hozz létre egy mappát a gépeden (pl. `Moodleslayer`).
2.  Másold bele a `manifest.json` és az `opre.js` fájlokat.
3.  Nyisd meg a Chrome böngészőt, és a címsorba írd be: `chrome://extensions/`
4.  A jobb felső sarokban kapcsold be a **Fejlesztői mód (Developer mode)** kapcsolót.
5.  Kattints a bal felső sarokban lévő **Csomagolatlan bővítmény betöltése (Load unpacked)** gombra.
6.  Válaszd ki a létrehozott `Moodleslayer` mappát.

## 🔑 Beállítás (API Kulcs megadása)

A működéshez saját DeepSeek API kulcsra van szükség:

1.  Nyisd meg az `opre.js` fájlt egy kódszerkesztőben vagy Jegyzettömbben.
2.  Keresd meg a fájl elején a konfigurációs részt:
    ```javascript
    // ================= CONFIG =================
    const DEEPSEEK_API_KEY = "sk-ide-írd-a-saját-kulcsodat"; 
    // ==========================================
    ```
3.  Cseréld ki a szöveget a valós API kulcsodra, majd mentsd el a fájlt.
4.  A `chrome://extensions/` oldalon kattints a Moodleslayer kártyáján lévő **Frissítés (Reload)** ikonra.

## ⚠️ Fontos biztonsági beállítás

Jelenleg a `manifest.json` fájlban a `"matches": ["<all_urls>"]` szerepel, ami azt jelenti, hogy a bővítmény *minden* weboldalon (YouTube, Facebook, stb.) figyeli a 0-1-2-3 gombokat. 

Ha **csak** az iskolád Moodle oldalán szeretnéd használni (ami biztonságosabb és kevésbé zavaró a mindennapi netezésnél), írd át a `manifest.json` fájlban azt a sort a saját Moodle címetekre, például így:
```json
"matches": ["*://moodle.sajatsuli.hu/*"]