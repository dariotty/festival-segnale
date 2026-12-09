// Costruisce le schede del Programma leggendo le tabelle "eventi" e "sedi" di Supabase.
// Il collegamento al database e le funzioni comuni sono in js/supabase.js.
// I file in dati/ restano come copia, ma la pagina non li legge.

const stato = document.getElementById("stato-eventi");
const griglia = document.getElementById("griglia-eventi");

function mostraStato(testo) {
  stato.textContent = testo;
  stato.hidden = false;
}

function creaParagrafo(classe, testo) {
  const paragrafo = document.createElement("p");
  if (classe) {
    paragrafo.className = classe;
  }
  paragrafo.textContent = testo;
  return paragrafo;
}

// Da Supabase "id" e "sede_id" arrivano come numeri: la sede si cerca per numero.
function creaScheda(evento, sedi) {
  const sede = sedi.get(evento.sede_id);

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
    creaParagrafo("event-meta", `${formattaGiorno(evento.data)} · ${formattaOrario(evento.orario)} · ${evento.categoria}`),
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
      leggiTabella("eventi", "id, titolo, data, orario, categoria, descrizione, immagine, immagine_alt, sede_id"),
      leggiTabella("sedi", "id, nome")
    ]);
  } catch (errore) {
    console.error("Programma non caricato:", errore);
    mostraStato("Non è stato possibile leggere i dati del programma. Riprova più tardi.");
    return;
  }

  if (eventi.length === 0) {
    mostraStato("Al momento non ci sono eventi in programma.");
    return;
  }

  const sedi = new Map(elencoSedi.map((sede) => [sede.id, sede]));
  eventi.sort(ordinaPerDataEOrario);

  griglia.append(...eventi.map((evento) => creaScheda(evento, sedi)));
  stato.hidden = true;
}

caricaProgramma();
