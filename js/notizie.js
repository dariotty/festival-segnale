// Notizie da Torino: legge la scheda "notizie" del foglio Google, pubblicata come CSV.
// Il foglio importa il feed RSS di ANSA Piemonte con IMPORTFEED, perché il browser
// non può leggere direttamente il feed di un altro sito (CORS).
// Il CSV è letto con Papa Parse, caricato da CDN in index.html.

const INDIRIZZO_NOTIZIE =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vSTULBQ_2S6-QUDw1etyT0XVLtDNbahOntIj3tsh3R--F_f0O3VYH_K2bfcpyzomCxydG37qcKaxVHX/pub?gid=1095018204&single=true&output=csv";
const MASSIMO_NOTIZIE = 5;

const statoNotizie = document.getElementById("stato-notizie");
const elencoNotizie = document.getElementById("elenco-notizie");

const formatoGiorno = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/Rome"
});
const formatoOra = new Intl.DateTimeFormat("it-IT", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Rome"
});

const MESI = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };

// Il feed scrive le date come "Tue, 1 Dec 2026 22:14:49 +0100".
// Si legge la data a mano, così il risultato non dipende dal browser.
function leggiData(testo) {
  const parti = /(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([+-]\d{4})?/.exec(testo);
  if (parti && parti[2] in MESI) {
    const [, giorno, mese, anno, ore, minuti, secondi = "0", fuso = "+0000"] = parti;
    const scarto = (fuso[0] === "-" ? -1 : 1) * (Number(fuso.slice(1, 3)) * 60 + Number(fuso.slice(3, 5)));
    const utc = Date.UTC(Number(anno), MESI[mese], Number(giorno), Number(ore), Number(minuti), Number(secondi));
    return new Date(utc - scarto * 60000);
  }
  const tentativo = new Date(testo);
  return Number.isNaN(tentativo.getTime()) ? null : tentativo;
}

// Si accettano solo collegamenti http e https.
function collegamentoSicuro(indirizzo) {
  try {
    const url = new URL(indirizzo);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

function creaNotizia(notizia) {
  const voce = document.createElement("li");

  if (notizia.quando) {
    const data = document.createElement("time");
    data.dateTime = notizia.quando.toISOString();
    data.textContent = `${formatoGiorno.format(notizia.quando)}, ore ${formatoOra.format(notizia.quando)}`;
    voce.append(data);
  }

  const collegamento = collegamentoSicuro(notizia.link);
  const titolo = document.createElement(collegamento ? "a" : "span");
  titolo.className = "notizia-titolo";
  titolo.textContent = notizia.titolo;
  if (collegamento) {
    titolo.href = collegamento;
  }
  voce.append(titolo);
  return voce;
}

async function caricaNotizie() {
  try {
    const opzioni = "timeout" in AbortSignal ? { signal: AbortSignal.timeout(8000) } : {};
    const risposta = await fetch(INDIRIZZO_NOTIZIE, opzioni);
    if (!risposta.ok) {
      throw new Error(`risposta ${risposta.status}`);
    }
    const risultato = Papa.parse(await risposta.text(), { header: true, skipEmptyLines: true });
    const campi = risultato.meta.fields || [];
    if (risultato.errors.length > 0 || !["titolo", "link", "data"].every((campo) => campi.includes(campo))) {
      throw new Error("CSV delle notizie non valido");
    }

    const notizie = risultato.data
      .filter((riga) => riga.titolo && riga.titolo.trim())
      .map((riga) => ({ titolo: riga.titolo.trim(), link: riga.link, quando: leggiData(riga.data || "") }))
      .sort((a, b) => (b.quando ? b.quando.getTime() : 0) - (a.quando ? a.quando.getTime() : 0))
      .slice(0, MASSIMO_NOTIZIE);

    if (notizie.length === 0) {
      statoNotizie.textContent = "Al momento non ci sono notizie da mostrare.";
      return;
    }

    elencoNotizie.append(...notizie.map(creaNotizia));
    elencoNotizie.hidden = false;
    statoNotizie.hidden = true;
  } catch (errore) {
    console.error("Notizie non caricate:", errore);
    statoNotizie.textContent = "Le notizie non sono disponibili in questo momento. Riprova più tardi.";
  }
}

caricaNotizie();
