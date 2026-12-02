// Costruisce le schede del Programma a partire da due CSV pubblicati da Google Fogli.
// Il CSV è letto con Papa Parse, caricato da CDN in programma.html.
// I file in dati/ restano come copia, ma la pagina non li legge.

const INDIRIZZO_EVENTI =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vSTULBQ_2S6-QUDw1etyT0XVLtDNbahOntIj3tsh3R--F_f0O3VYH_K2bfcpyzomCxydG37qcKaxVHX/pub?gid=711982039&single=true&output=csv";
const INDIRIZZO_SEDI =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vSTULBQ_2S6-QUDw1etyT0XVLtDNbahOntIj3tsh3R--F_f0O3VYH_K2bfcpyzomCxydG37qcKaxVHX/pub?gid=1836996062&single=true&output=csv";

const stato = document.getElementById("stato-eventi");
const griglia = document.getElementById("griglia-eventi");

const formatoGiorno = new Intl.DateTimeFormat("it-IT", {
  weekday: "long",
  day: "numeric",
  month: "long"
});

function mostraStato(testo) {
  stato.textContent = testo;
  stato.hidden = false;
}

// La prima riga del CSV contiene i nomi dei campi: ogni riga diventa un oggetto
// con quelle chiavi. Tutti i valori arrivano come testo.
// Se mancano i campi attesi (per esempio il foglio non è più pubblicato e
// arriva una pagina HTML), la lettura è considerata non riuscita.
async function leggiCSV(indirizzo, campiNecessari) {
  const risposta = await fetch(indirizzo);
  if (!risposta.ok) {
    throw new Error(`${indirizzo}: risposta ${risposta.status}`);
  }
  const testo = await risposta.text();
  const risultato = Papa.parse(testo, { header: true, skipEmptyLines: true });
  if (risultato.errors.length > 0) {
    throw new Error(`${indirizzo}: ${risultato.errors[0].message}`);
  }
  const campi = risultato.meta.fields || [];
  const mancanti = campiNecessari.filter((campo) => !campi.includes(campo));
  if (mancanti.length > 0) {
    throw new Error(`${indirizzo}: mancano i campi ${mancanti.join(", ")}`);
  }
  return risultato.data;
}

// Nel CSV gli id sono testo: si confrontano sempre come testo, senza spazi.
function chiave(id) {
  return String(id).trim();
}

// "2026-06-12" diventa "Venerdì 12 giugno". La data è creata in ora locale,
// così il fuso orario non la sposta al giorno prima.
function formattaGiorno(data) {
  const [anno, mese, giorno] = String(data).split("-").map(Number);
  const quando = new Date(anno, mese - 1, giorno);
  if (Number.isNaN(quando.getTime())) {
    return data;
  }
  const testo = formatoGiorno.format(quando);
  return testo.charAt(0).toUpperCase() + testo.slice(1);
}

function creaParagrafo(classe, testo) {
  const paragrafo = document.createElement("p");
  if (classe) {
    paragrafo.className = classe;
  }
  paragrafo.textContent = testo;
  return paragrafo;
}

function creaScheda(evento, sedi) {
  const sede = sedi.get(chiave(evento.sede_id));

  const scheda = document.createElement("article");
  scheda.className = "event-card";

  const immagine = document.createElement("img");
  immagine.src = evento.immagine;
  immagine.alt = evento.immagine_alt;
  immagine.width = 900;
  immagine.height = 600;

  const corpo = document.createElement("div");
  corpo.className = "event-body";

  const titolo = document.createElement("h3");
  titolo.textContent = evento.titolo;

  const luogo = creaParagrafo("event-place", "");
  const etichetta = document.createElement("strong");
  etichetta.textContent = "Sede:";
  luogo.append(etichetta, " ", sede ? sede.nome : "Sede da definire");

  corpo.append(
    creaParagrafo("event-meta", `${formattaGiorno(evento.data)} · ${evento.orario} · ${evento.categoria}`),
    titolo,
    creaParagrafo("", evento.descrizione),
    luogo
  );
  scheda.append(immagine, corpo);
  return scheda;
}

async function caricaProgramma() {
  let eventi;
  let elencoSedi;
  try {
    [eventi, elencoSedi] = await Promise.all([
      leggiCSV(INDIRIZZO_EVENTI, ["id", "titolo", "data", "orario", "categoria", "descrizione", "immagine", "immagine_alt", "sede_id"]),
      leggiCSV(INDIRIZZO_SEDI, ["id", "nome"])
    ]);
  } catch (errore) {
    console.error("Programma non caricato:", errore);
    mostraStato("Non è stato possibile leggere i dati del programma. Riprova più tardi.");
    return;
  }

  if (!Array.isArray(eventi) || eventi.length === 0) {
    mostraStato("Al momento non ci sono eventi in programma.");
    return;
  }

  const sedi = new Map((Array.isArray(elencoSedi) ? elencoSedi : []).map((sede) => [chiave(sede.id), sede]));
  eventi.sort((a, b) => `${a.data} ${a.orario}`.localeCompare(`${b.data} ${b.orario}`));

  griglia.append(...eventi.map((evento) => creaScheda(evento, sedi)));
  stato.hidden = true;
}

caricaProgramma();
