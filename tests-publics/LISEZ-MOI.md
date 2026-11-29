# Tests publics

`node tests-publics/test-rotation.mjs`. Pour le parcours navigateur : installer Playwright pour Python, Chromium et FFmpeg, servir la racine avec `python3 -m http.server 8000` puis lancer `URL_GABARITS=http://127.0.0.1:8000 python3 tests-publics/test-navigateur-synthetique.py`. `CHROMIUM` peut indiquer un exécutable Chromium. Le script fabrique des images de couleur et des réponses fictives, puis écrit les MP4 dans un répertoire temporaire. Le test ne vérifie ni prise de vue caméra physique ni voix.
