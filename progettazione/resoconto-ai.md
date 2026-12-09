# Resoconto del lavoro con l'AI

Strumento usato: Claude Code.

## Sessione 1 — 4 novembre 2026

- **Che cosa ho chiesto:** far funzionare menu e pulsante «Esplora il programma», colorare la linea dell'intestazione con il colore principale, disporre le schede del Programma con CSS Grid (1, 2 e 3 colonne), aggiungere i quattro eventi mancanti, personalizzare colori, caratteri e spaziature.
- **Che cosa ho usato:** le modifiche proposte ai collegamenti, la griglia con `gap` e media query a 600 e 1024 px, le quattro schede generate dai contenuti forniti.
- **Che cosa ho modificato o scelto io:** il colore principale (prima rosso), lo spazio sotto l'intestazione (ridotto due volte), il padding delle schede, la dimensione del sottotitolo; ho chiesto il logo nel carattere dei titoli ma non il sottotitolo.
- **Come ho verificato:** ho controllato le pagine a varie larghezze (numero di colonne, assenza di scorrimento orizzontale) e il contrasto dei colori rispetto al riferimento di 4,5:1.
- **Problemi e soluzioni:** all'inizio i font erano scaricati nella cartella del sito per non usare servizi esterni; la consegna successiva ha chiesto invece il collegamento a Google Fonts, che ho adottato.

## Sessione 2 — 11 novembre 2026

- **Che cosa ho chiesto:** la pagina Info e luoghi con galleria Swiper 14.4.0, mappa uMap, indirizzi e indicazioni per le tre sedi.
- **Che cosa ho usato:** la struttura della pagina, la galleria con pulsanti Precedente/Successiva e senza avanzamento automatico, i testi alternativi delle foto scritti a partire dalle immagini, le schede delle sedi con i collegamenti a Google Maps.
- **Come ho verificato:** ho provato i pulsanti della galleria con mouse e tastiera (focus visibile, Invio e Spazio cambiano foto) e ho controllato le pagine a 375, 768 e 1280 px.
- **Problemi e soluzioni:** nell'anteprima di VS Code la mappa mostrava «403 Forbidden». Con l'AI ho scoperto che uMap blocca le richieste dell'anteprima di VS Code (Electron) ma non quelle dei browser normali. Soluzione: controllare la mappa nel browser.

## Sessione 3 — 18 novembre 2026

- **Che cosa ho chiesto:** una moodboard, il carattere Instrument Serif per i titoli da Google Fonts, i colori #264653 e #2A9D8F, il menu in colonna sul telefono, l'intestazione sticky, titoli più grandi, il nome «Segnale» in corsivo.
- **Che cosa ho scartato:** il moodboard in PDF generato dall'AI: l'ho fatto annullare e ho realizzato il mio, poi salvato in `progettazione/moodboard.pdf`.
- **Che cosa ho usato o modificato:** il collegamento a Google Fonts (poi esteso al corsivo), #264653 come colore principale e #2A9D8F solo per elementi grafici, l'intestazione sticky resa più compatta sul telefono.
- **Come ho verificato:** ho controllato i contrasti, l'intestazione sticky durante lo scorrimento a larghezza di telefono e di computer e, dopo la pubblicazione, il sito pubblico, compreso il caricamento dei font nel pannello Network.
- **Problemi e soluzioni:** #2A9D8F non raggiunge il contrasto 4,5:1 con il testo, quindi è usato solo per bordi e decorazioni; Instrument Serif non ha il grassetto, quindi i titoli sono a peso normale; sul telefono l'intestazione sticky occupava il 36% dello schermo ed è stata compattata.

## Sessione 4 — 25 novembre 2026

- **Che cosa ho chiesto:** completare `dati/eventi.json` e `dati/sedi.json`, descriverli in `dati/SCHEMA.md` con lo schema Mermaid, generare il Programma con `fetch`, aggiungere il meteo di Torino da Open-Meteo in Info e luoghi.
- **Che cosa ho usato:** i dati presi dalle pagine del sito, la scheda dati, `js/programma.js` (schede costruite dai JSON, messaggi di caricamento, nessun evento ed errore, «Sede da definire») e `js/meteo.js`.
- **Che cosa ho modificato:** ho riportato il menu in riga a tutte le larghezze, perché la colonna sul telefono peggiorava la visualizzazione.
- **Come ho verificato:** con Live Preview ho fatto le cinque prove richieste, ripristinando ogni volta i file: nome di una sede cambiato, eventi vuoti, `sedi.json` rinominato, `sede_id` inesistente, `temperatura_2m` nell'indirizzo del meteo. Poi ho controllato il resto del sito a larghezza di telefono e di computer.
- **Problemi e soluzioni:** con il doppio clic `fetch` non funziona, serve Live Preview; nel test di errore del meteo comparivano riquadri vuoti perché `display: grid` scavalcava `hidden`, corretto con una regola CSS. Dopo il push, su GitHub Pages il meteo compariva senza stile: il browser usava ancora il vecchio `style.css` dalla cache. Risolto ricaricando con Cmd+Shift+R.

## Sessione 5 — 2 dicembre 2026

- **Che cosa ho chiesto:** convertire i due JSON in CSV, far leggere al Programma i CSV con Papa Parse e poi i CSV pubblicati da un foglio Google; aggiungere al foglio la scheda `notizie` con `IMPORTFEED` del feed di ANSA Piemonte e nella Home una sezione «Notizie da Torino»; aggiornare `dati/SCHEMA.md`.
- **Che cosa ho usato:** Papa Parse 5.4.1 da CDN, `js/programma.js` adattato ai CSV, il nuovo `js/notizie.js` (al massimo cinque notizie, data in italiano, titolo collegato all'articolo, citazione della fonte, messaggio d'errore), la scheda dati aggiornata.
- **Che cosa ho modificato o scartato:** i CSV locali in `dati/` sono stati il primo passo e poi sono stati sostituiti dal foglio pubblicato; JSON e CSV restano nella cartella solo come copia.
- **Come ho verificato:** con Live Preview ho fatto le prove richieste, ripristinando ogni volta foglio e file: nome di una sede cambiato nel foglio, `sede_id` inesistente, righe degli eventi tagliate lasciando i nomi dei campi, una lettera cambiata nell'indirizzo CSV degli eventi e in quello delle notizie. Poi ho controllato le tre pagine a larghezza di telefono e di computer, meteo compreso.
- **Problemi e soluzioni:** nel CSV ogni valore è testo, quindi `sede_id` e `id` si confrontano come testo; la data del feed arriva in inglese («Tue, 1 Dec 2026 22:14:49 +0100») e va convertita; le notizie si aggiornano con qualche ora di ritardo, perché Google rilegge il feed periodicamente. Dopo aver pubblicato la scheda `notizie`, eventi e sedi non erano più leggibili e il Programma mostrava il messaggio d'errore: pubblicando una sola scheda si sostituisce la pubblicazione precedente. Soluzione: pubblicare l'intero documento.

## Sessione 6 — 9 dicembre 2026

- **Che cosa ho chiesto:** spostare eventi e sedi dal foglio Google a due tabelle Supabase collegate; far leggere il Programma da Supabase con `supabase-js` 2.118.0; generare dai dati, in Info e luoghi, la galleria e le schede delle sedi con i loro eventi; aggiornare `dati/SCHEMA.md`; poi far verificare all'AI le pagine su un server locale.
- **Che cosa ho fornito all'AI:** la consegna, i file del sito, l'indirizzo del progetto e la publishable key. Non ho fornito la secret key.
- **Che cosa ho usato:** `js/supabase.js` (indirizzo, chiave e lettura comune delle tabelle), `js/programma.js` adattato a Supabase, il nuovo `js/sedi.js` per Info e luoghi, la scheda dati aggiornata con tipi, chiave esterna e regola di sola lettura.
- **Come ho verificato:**
  - Ho controllato le pagine: nel Programma 6 schede in ordine con il nome della sede; in Info e luoghi 3 fotografie con testo alternativo e didascalia e 3 schede delle sedi, ognuna con i suoi 2 eventi; i pulsanti della galleria vanno avanti e indietro e ricominciano dopo l'ultima fotografia; nessun elemento esce dai bordi della pagina; il meteo si carica.
  - Su una copia del sito, per non toccare file e dati, ho cambiato una lettera della publishable key (compaiono i messaggi d'errore del Programma e delle sedi, il meteo continua a funzionare) e ho simulato tabelle vuote, come quando manca la regola di lettura (compaiono i messaggi di nessun evento e di nessuna sede).
  - Dopo il push ho controllato che GitHub Pages servisse i file nuovi e che Supabase accettasse le richieste da `dariotty.github.io`.
- **Problemi e soluzioni:** in Supabase `id` e `sede_id` sono numeri, non testo come nel CSV, quindi il confronto ora avviene fra numeri. `supabase-js` non lancia eccezioni ma restituisce `{ data, error }`: il codice trasforma `error` in un'eccezione per mostrare il messaggio d'errore. Senza regola di lettura Supabase non dà errore ma un elenco vuoto. Swiper va avviato dopo aver inserito le fotografie, altrimenti la galleria resta vuota. La tabella `sedi` non ha un campo per i crediti delle fotografie, quindi i crediti sono scritti in una riga sotto la galleria. Se Swiper non arriva dal CDN, le fotografie restano visibili una sotto l'altra e i pulsanti si nascondono (con una regola CSS, perché `display: flex` scavalcava `hidden`).
