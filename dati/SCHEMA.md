# Scheda dati — Segnale

I dati del festival stanno in un foglio Google con due schede, `eventi` e `sedi`, pubblicate sul web in formato CSV. La pagina Programma legge i due CSV da questi indirizzi:

- eventi: <https://docs.google.com/spreadsheets/d/e/2PACX-1vSTULBQ_2S6-QUDw1etyT0XVLtDNbahOntIj3tsh3R--F_f0O3VYH_K2bfcpyzomCxydG37qcKaxVHX/pub?gid=711982039&single=true&output=csv>
- sedi: <https://docs.google.com/spreadsheets/d/e/2PACX-1vSTULBQ_2S6-QUDw1etyT0XVLtDNbahOntIj3tsh3R--F_f0O3VYH_K2bfcpyzomCxydG37qcKaxVHX/pub?gid=1836996062&single=true&output=csv>

In ogni CSV la prima riga contiene i nomi dei campi e ogni riga successiva è un record. Nella cartella `dati/` restano come copia `eventi.json`, `sedi.json`, `eventi.csv` e `sedi.csv`, con gli stessi contenuti: la pagina non li legge.

Lo stesso foglio contiene anche la scheda `notizie`, che importa il feed RSS di ANSA Piemonte per la sezione «Notizie da Torino» della Home. Non fa parte dello schema Evento–Sede.

## Entità

- **Evento**: un appuntamento del festival (incontro, laboratorio o mostra). Scheda `eventi` del foglio.
- **Sede**: un luogo in cui si svolgono gli eventi. Scheda `sedi` del foglio.

## Campi di Evento

| Campo | Tipo | Esempio |
| --- | --- | --- |
| `id` | numero intero (chiave primaria) | `1` |
| `titolo` | testo | `Lettere in movimento` |
| `data` | data nel formato `AAAA-MM-GG` | `2026-06-12` |
| `orario` | ora nel formato `HH:MM` | `10:00` |
| `categoria` | testo: `Incontro`, `Laboratorio` o `Mostra` | `Incontro` |
| `descrizione` | testo | `Come cambia un messaggio quando cambiano le lettere? …` |
| `immagine` | percorso relativo dell'immagine | `assets/lettere-in-movimento.svg` |
| `immagine_alt` | testo alternativo dell'immagine | `Lettere geometriche disposte su una griglia` |
| `sede_id` | numero intero (chiave esterna verso `Sede.id`) | `1` |

## Campi di Sede

| Campo | Tipo | Esempio |
| --- | --- | --- |
| `id` | numero intero (chiave primaria) | `1` |
| `nome` | testo: nome nel festival — luogo reale | `Officina Nord — Sede centrale` |
| `indirizzo` | testo | `Corso Duca degli Abruzzi 24, Torino` |

Nel CSV ogni valore arriva come testo, anche `id` e `sede_id`: la pagina confronta `sede_id` e `id` come testo, senza spazi ai lati. I testi che contengono una virgola sono racchiusi tra virgolette.

## Chiave primaria

In entrambe le entità la chiave primaria è `id`: un numero univoco all'interno della propria entità e stabile, cioè non cambia quando si modificano gli altri campi. Gli `id` non devono essere consecutivi.

## Relazione

Una sede può ospitare più eventi; ogni evento si svolge in una sola sede. Il campo `Evento.sede_id` fa riferimento a `Sede.id`: nome e indirizzo della sede sono scritti solo nella scheda `sedi` e ogni evento li richiama tramite `sede_id`.

## Quantità

- 6 eventi (`id` da 1 a 6), tre per ciascuno dei due giorni del festival.
- 3 sedi (`id` da 1 a 3), ognuna con due eventi.

## Chi aggiorna i dati e come

Chi gestisce il sito modifica il foglio Google, nelle schede `eventi` e `sedi`, senza cambiare la prima riga con i nomi dei campi. Controlla che ogni `id` sia univoco e che ogni `sede_id` corrisponda a una sede esistente. Il foglio è pubblicato sul web: le modifiche compaiono nel sito dopo qualche minuto, senza commit né push. Servono commit e push solo quando cambiano le pagine, lo stile o gli script, oppure se si vogliono aggiornare le copie in `dati/`.

Il foglio va pubblicato per intero (File › Condividi › Pubblica sul web › Intero documento). Se si pubblica una sola scheda, le altre smettono di essere leggibili e il Programma mostra il messaggio d'errore.

## Che cosa mostra la pagina

La pagina **Programma** mostra i sei eventi come schede su una griglia (una, due o tre colonne secondo la larghezza dello schermo). Ogni scheda riporta immagine con testo alternativo, giorno e orario, categoria, titolo, descrizione e sede; il nome della sede si ottiene dalla scheda `sedi` attraverso `sede_id`, e se la sede non esiste compare «Sede da definire». Mentre i dati arrivano la pagina mostra un messaggio di caricamento; mostra un messaggio anche quando non ci sono eventi e quando un CSV non si legge. La pagina **Info e luoghi** mostra le tre sedi con nome e indirizzo, scritti direttamente nella pagina.

## Schema Evento–Sede

```mermaid
erDiagram
    SEDE ||--o{ EVENTO : "ospita"
    SEDE {
        int id PK "univoco e stabile"
        string nome
        string indirizzo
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
        int sede_id FK "riferimento a SEDE.id"
    }
```
