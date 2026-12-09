// Collegamento al database Supabase del festival, usato da Programma e Info e luoghi.
// La libreria supabase-js è caricata da CDN nella pagina e crea la variabile globale "supabase".
//
// Qui vanno solo l'indirizzo del progetto e la publishable key: sono pubbliche per natura,
// perché i dati li proteggono le regole di sola lettura (RLS) sulle tabelle.
// La secret key non va MAI scritta qui né in nessun altro file della repository.

const INDIRIZZO_SUPABASE = "https://tfksyiicgbdnmzeamjbf.supabase.co";
const CHIAVE_SUPABASE = "sb_publishable_lQek8cl0xa2cfMlcuO3Peg_YW1SyUuy";

const database = supabase.createClient(INDIRIZZO_SUPABASE, CHIAVE_SUPABASE);

// Legge tutte le righe di una tabella con i campi indicati.
// supabase-js non lancia eccezioni: restituisce { data, error }. Qui l'errore
// diventa un'eccezione, così le pagine lo gestiscono con try/catch.
// Se una regola di lettura manca, Supabase non dà errore ma un elenco vuoto.
async function leggiTabella(tabella, campi) {
  const { data, error } = await database.from(tabella).select(campi).order("id");
  if (error) {
    throw new Error(`${tabella}: ${error.message}`);
  }
  return Array.isArray(data) ? data : [];
}

// "2026-06-12" diventa "Venerdì 12 giugno". La data è creata in ora locale,
// così il fuso orario non la sposta al giorno prima.
const formatoGiorno = new Intl.DateTimeFormat("it-IT", {
  weekday: "long",
  day: "numeric",
  month: "long"
});

function formattaGiorno(data) {
  const [anno, mese, giorno] = String(data).split("-").map(Number);
  const quando = new Date(anno, mese - 1, giorno);
  if (Number.isNaN(quando.getTime())) {
    return data;
  }
  const testo = formatoGiorno.format(quando);
  return testo.charAt(0).toUpperCase() + testo.slice(1);
}

// Si tengono solo ore e minuti: se un giorno "orario" diventasse di tipo time,
// arriverebbe come "10:00:00".
function formattaOrario(orario) {
  return String(orario).slice(0, 5);
}

function ordinaPerDataEOrario(a, b) {
  return `${a.data} ${a.orario}`.localeCompare(`${b.data} ${b.orario}`);
}
