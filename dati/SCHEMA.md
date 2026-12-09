# Scheda dati — Segnale

I dati del festival stanno in un database **Supabase**, in due tabelle collegate: `eventi` e `sedi`. Le pagine **Programma** e **Info e luoghi** le leggono con la libreria `supabase-js` 2.118.0, caricata da CDN.

- Indirizzo del progetto: `https://tfksyiicgbdnmzeamjbf.supabase.co`
- Chiave usata dal sito: la **publishable key** (comincia con `sb_publishable_`), scritta in `js/supabase.js`. È pubblica per natura: i dati li proteggono le regole di sola lettura descritte sotto.
- La **secret key** non va mai nel sito, nella repository o nelle richieste all'AI.

Nella cartella `dati/` restano come copia `eventi.json`, `sedi.json`, `eventi.csv` e `sedi.csv`: la pagina non li legge. Il foglio Google resta solo per la scheda `notizie`, che importa il feed RSS di ANSA Piemonte per la sezione «Notizie da Torino» della Home e non fa parte dello schema Evento–Sede.

## Entità

- **Evento**: un appuntamento del festival (incontro, laboratorio o mostra). Tabella `eventi`.
- **Sede**: un luogo in cui si svolgono gli eventi. Tabella `sedi`.

## Campi di Evento (tabella `eventi`)

| Campo | Tipo in Supabase | Esempio |
| --- | --- | --- |
| `id` | `int8`, chiave primaria | `1` |
| `titolo` | `text` | `Lettere in movimento` |
| `data` | `text`, formato `AAAA-MM-GG` | `2026-06-12` |
| `orario` | `text`, formato `HH:MM` | `10:00` |
| `categoria` | `text`: `Incontro`, `Laboratorio` o `Mostra` | `Incontro` |
| `descrizione` | `text` | `Come cambia un messaggio quando cambiano le lettere? …` |
| `immagine` | `text`, percorso relativo dell'immagine | `assets/lettere-in-movimento.svg` |
| `immagine_alt` | `text`, testo alternativo dell'immagine | `Lettere geometriche disposte su una griglia` |
| `sede_id` | `int8`, chiave esterna verso `sedi.id` | `1` |

## Campi di Sede (tabella `sedi`)

| Campo | Tipo in Supabase | Esempio |
| --- | --- | --- |
| `id` | `int8`, chiave primaria | `1` |
| `nome` | `text`: nome nel festival — luogo reale | `Officina Nord — Sede centrale` |
| `indirizzo` | `text` | `Corso Duca degli Abruzzi 24, Torino` |
| `luogo` | `text`: nome del luogo reale | `Politecnico, sede centrale` |
| `immagine` | `text`, percorso relativo della fotografia | `assets/luoghi/sede-centrale.jpg` |
| `immagine_alt` | `text`, testo alternativo della fotografia | `Facciata della sede centrale del Politecnico, …` |
| `latitudine` | numero decimale | `45.0619` |
| `longitudine` | numero decimale | `7.6607` |

`luogo`, `immagine` e `immagine_alt` sono nuovi: servono a Info e luoghi per la galleria e le schede delle sedi. `latitudine` e `longitudine` descrivono la posizione della sede; per ora la pagina non le usa, perché la mappa uMap ha i suoi punti.

Da Supabase `id` e `sede_id` arrivano come numeri, non come testo: la pagina li confronta come numeri.

## Chiave primaria

In entrambe le entità la chiave primaria è `id`: un numero univoco all'interno della propria entità e stabile, cioè non cambia quando si modificano gli altri campi. Gli `id` non devono essere consecutivi.

## Relazione e chiave esterna

Una sede può ospitare più eventi; ogni evento si svolge in una sola sede. `eventi.sede_id` è una **chiave esterna** verso `sedi.id`: nome e indirizzo della sede sono scritti solo nella tabella `sedi` e ogni evento li richiama tramite `sede_id`. Supabase rifiuta un evento con un `sede_id` che non corrisponde a nessuna sede.

## Regola di sola lettura

Su entrambe le tabelle è attiva la **Row Level Security** con una sola regola: lettura (`SELECT`) consentita a tutti (ruolo `anon`). Non ci sono regole per inserire, modificare o cancellare, quindi con la publishable key si può solo leggere. Se la regola di lettura manca, Supabase non dà errore ma restituisce un elenco vuoto, e il Programma mostra il messaggio «nessun evento».

## Quantità

- 6 eventi (`id` da 1 a 6), tre per ciascuno dei due giorni del festival.
- 3 sedi (`id` da 1 a 3), ognuna con due eventi.

## Chi aggiorna i dati e come

Chi gestisce il sito modifica le righe dal pannello di Supabase (**Table Editor**), nelle tabelle `eventi` e `sedi`, senza cambiare i nomi delle colonne. L'`id` deve essere univoco; il `sede_id` di un evento deve corrispondere a una sede esistente (lo controlla la chiave esterna). Le modifiche compaiono nel sito appena si ricarica la pagina, **senza commit né push**. Servono commit e push solo quando cambiano le pagine, lo stile o gli script, oppure se si vogliono aggiornare le copie in `dati/`. Una nuova fotografia di sede va prima aggiunta in `assets/luoghi/` con commit e push, poi indicata nel campo `immagine`.

## Che cosa mostrano le pagine

La pagina **Programma** mostra gli eventi come schede su una griglia (una, due o tre colonne secondo la larghezza dello schermo), ordinati per giorno e orario. Ogni scheda riporta immagine con testo alternativo, giorno e orario, categoria, titolo, descrizione e sede; il nome della sede si ottiene dalla tabella `sedi` attraverso `sede_id`, e se la sede non esiste compare «Sede da definire». La pagina mostra un messaggio di caricamento, uno quando non ci sono eventi e uno d'errore quando Supabase non risponde.

La pagina **Info e luoghi** genera dalla tabella `sedi` la galleria (una fotografia per sede, con testo alternativo e didascalia con luogo e indirizzo) e le schede delle sedi (luogo, nome nel festival, indirizzo, collegamento alle indicazioni ed elenco degli eventi ospitati, letto dalla tabella `eventi`, oppure «Questa sede non ospita eventi»). La galleria Swiper si avvia solo dopo che le fotografie sono arrivate. Ci sono messaggi di caricamento, di nessuna sede e d'errore; mappa uMap e meteo funzionano anche se Supabase non risponde. I crediti delle fotografie sono scritti nella pagina, sotto la galleria.

## Schema Evento–Sede

```mermaid
erDiagram
    SEDE ||--o{ EVENTO : "ospita"
    SEDE {
        int id PK "univoco e stabile"
        string nome
        string indirizzo
        string luogo
        string immagine
        string immagine_alt
        float latitudine
        float longitudine
    }
    EVENTO {
        int id PK "univoco e stabile"
        string titolo
        string data "AAAA-MM-GG"
        string orario "HH:MM"
        string categoria
        string descrizione
        string immagine
        string immagine_alt
        int sede_id FK "chiave esterna verso SEDE.id"
    }
```
