# Idea Camino — sito statico

Sito vetrina di Idea Camino (stufe, camini e inserti, Borgosatollo BS).
HTML, CSS e JavaScript puri: niente WordPress, niente database, niente plugin da aggiornare.

## Struttura
- `index.html` — home
- `grazie.html` — pagina dopo l'invio del modulo
- `privacy.html` — informativa privacy (testo da completare)
- `404.html` — pagina non trovata
- `css/style.css` — tutto lo stile (colori e font in cima, nelle variabili `--ic-*`)
- `js/main.js` — menu mobile, header allo scroll, animazioni, contatori, carosello, FAQ
- `img/` — immagini WebP e logo SVG
- `netlify.toml` — pubblicazione e header di sicurezza

## Vedere il sito in locale
Apri `index.html` nel browser, oppure da questa cartella: `python3 -m http.server` e vai su http://localhost:8000

## Pubblicare (Netlify, gratuito)
1. netlify.com > Add new site > Import from GitHub > questo repo. Nessun comando di build, cartella `.`
2. Il modulo contatti funziona da solo con Netlify Forms: i messaggi arrivano in Netlify > Forms.
   Per riceverli via email: Site settings > Forms > Form notifications > Email.
3. Dominio: Domain management > aggiungi `ideacamino.it` e copia i record DNS nel pannello Aruba.

## Da completare prima della pubblicazione
- Link social nel footer (ora `#`)
- Partita IVA nel footer
- Testo della privacy policy (e banner cookie solo se si aggiungono strumenti di tracciamento)

## Pagine e build

Pagine: `index.html` (home), `soluzioni.html`, `stufe-a-pellet.html`, `stufe-a-legna.html`, `inserti-camini.html`, `servizi.html`, `realizzazioni.html`, `chi-siamo.html`, `contatti.html`, più `privacy.html`, `grazie.html` e `404.html`.

Header, footer e `<head>` sono condivisi e si generano con:

```
python3 tools/build.py
```

- Il contenuto delle pagine interne sta in `tools/pages/*.html` (non modificare a mano i file generati nella cartella principale).
- Menu, telefono, indirizzo e icone si cambiano in `tools/build.py`.
- Lo script aggiorna anche `sitemap.xml` e `robots.txt`.
- Form: la home usa il form Netlify `contatti`, la pagina Contatti usa `richiesta` (con il campo "Mi interessa").
