# Zadanie dla Claude Code (Opus, effort low)

Projekt: przeglądarkowa gra "Kariera Piłkarza" (klon okregowka.pl, po polsku). Jeden plik `index.html` budowany przez `python3 build.py` z head.html + style.css + engine.js + ui.js. Testy: `node test.js`, `node wtest2.js`.

## Do zrobienia
1. Utwórz prywatne repo GitHub `kariera-pilkarza` (gh repo create), wrzuć cały projekt, pierwszy commit.
2. Dodaj `netlify.toml` (publish = ".", bez build command; index.html jest już zbudowany) i .gitignore. Podłącz repo do Netlify (netlify CLI: `netlify init`/`netlify deploy --prod`).
3. Multiplayer: gra używa `window.claude` (db: players, worlds, wplayers; room: feed; user). Poza Claude to nie działa. Zastąp tę warstwę Supabase (tabele + realtime) albo Firebase Firestore, tak żeby wielu graczy (nie tylko 2) wpisywało ten sam kod świata i grało we wspólnym świecie bez logowania (anonimowe ID w localStorage). Zachowaj: seedowany wspólny świat, publikację stanu gracza (`h` na rok), duchy 👤, oczekiwanie do 60 s, porównanie karier, feed na żywo. Gra solo ma dalej działać bez backendu.
4. Klucze Supabase/Firebase wstaw w jednym miejscu (stała na górze ui.js); poproś mnie o URL i klucz anon.
5. Po zmianach: `python3 build.py`, uruchom testy, commit, push.

## Dane
V liga, klasa okręgowa i klasa A (Wielkopolska) są prawdziwe z laczynaspilka.pl. Zawodnicy są generowani. Nie pobieraj danych z API laczynaspilka (reCAPTCHA).
