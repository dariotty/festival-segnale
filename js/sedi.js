// Info e luoghi: galleria e schede delle sedi generate dalle tabelle "sedi" ed "eventi" di Supabase.
// Il collegamento al database e le funzioni comuni sono in js/supabase.js; Swiper è caricato da CDN.
// Mappa e meteo non dipendono da questo file: se Supabase non risponde, il resto della pagina funziona.

const statoGalleria = document.getElementById("stato-galleria");
const galleria = document.getElementById("galleria");
const fotoGalleria = document.getElementById("galleria-foto");
const statoSedi = document.getElementById("stato-sedi");
const schedeSedi = document.getElementById("schede-sedi");

function mostraMessaggioSedi(testo) {
  statoGalleria.textContent = testo;
  statoSedi.textContent = testo;
  statoGalleria.hidden = false;
  statoSedi.hidden = false;
}

function creaTesto(tag, testo, classe) {
  const elemento = document.createElement(tag);
  elemento.textContent = testo;
  if (classe) {
    elemento.className = classe;
  }
  return elemento;
}

// Una fotografia della galleria: immagine con testo alternativo e didascalia con luogo e indirizzo.
function creaFoto(sede) {
  const figura = document.createElement("figure");
  figura.className = "swiper-slide";

  const immagine = document.createElement("img");
  immagine.src = sede.immagine;
  immagine.alt = sede.immagine_alt;
  immagine.width = 1200;
  immagine.height = 675;

  const didascalia = document.createElement("figcaption");
  didascalia.append(
    creaTesto("strong", sede.luogo),
    creaTesto("span", `${sede.indirizzo} · ${sede.nome} nel festival immaginario.`)
  );

  figura.append(immagine, didascalia);
  return figura;
}

// Una scheda: luogo, nome nel festival, indirizzo, indicazioni ed eventi ospitati.
function creaSchedaSede(sede, eventiSede) {
  const scheda = document.createElement("article");
  scheda.className = "event-card";

  const corpo = document.createElement("div");
  corpo.className = "event-body";

  const nome = creaTesto("p", "", "event-place");
  nome.append(creaTesto("strong", "Nel festival:"), " ", sede.nome);

  const indicazioni = document.createElement("a");
  indicazioni.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(sede.indirizzo)}`;
  indicazioni.textContent = `Indicazioni per ${sede.luogo}`;
  const paragrafoIndicazioni = document.createElement("p");
  paragrafoIndicazioni.append(indicazioni);

  corpo.append(
    creaTesto("h3", sede.luogo),
    creaTesto("address", sede.indirizzo),
    nome,
    paragrafoIndicazioni,
    creaTesto("h4", "Eventi in questa sede")
  );

  if (eventiSede.length === 0) {
    corpo.append(creaTesto("p", "Questa sede non ospita eventi."));
  } else {
    const elenco = document.createElement("ul");
    elenco.className = "eventi-sede";
    for (const evento of eventiSede) {
      const voce = document.createElement("li");
      voce.append(
        creaTesto("span", `${formattaGiorno(evento.data)} · ${formattaOrario(evento.orario)}`, "eventi-sede-quando"),
        " ",
        creaTesto("strong", evento.titolo)
      );
      elenco.append(voce);
    }
    corpo.append(elenco);
  }

  scheda.append(corpo);
  return scheda;
}

// Swiper si avvia solo dopo che le fotografie sono nella pagina:
// se partisse prima, conterebbe zero fotografie e la galleria resterebbe vuota.
// Se Swiper non arriva dal CDN, le fotografie restano visibili una sotto l'altra
// e si nascondono i pulsanti, che non funzionerebbero.
function avviaGalleria() {
  if (typeof Swiper === "undefined") {
    console.error("Swiper non caricato: la galleria resta senza scorrimento.");
    document.querySelector(".galleria-controlli").hidden = true;
    return;
  }
  new Swiper(".galleria-luoghi", {
    slidesPerView: 1,
    spaceBetween: 16,
    rewind: true,
    keyboard: { enabled: true, onlyInViewport: true },
    navigation: {
      prevEl: ".galleria-precedente",
      nextEl: ".galleria-successiva"
    },
    a11y: {
      containerMessage: "Galleria fotografica delle sedi",
      prevSlideMessage: "Fotografia precedente",
      nextSlideMessage: "Fotografia successiva",
      slideLabelMessage: "Fotografia {{index}} di {{slidesLength}}"
    }
  });
}

async function caricaSedi() {
  let sedi;
  let eventi;
  try {
    [sedi, eventi] = await Promise.all([
      leggiTabella("sedi", "id, nome, indirizzo, luogo, immagine, immagine_alt"),
      leggiTabella("eventi", "id, titolo, data, orario, sede_id")
    ]);
  } catch (errore) {
    console.error("Sedi non caricate:", errore);
    mostraMessaggioSedi("Non è stato possibile leggere i dati delle sedi. Riprova più tardi.");
    return;
  }

  if (sedi.length === 0) {
    mostraMessaggioSedi("Al momento non ci sono sedi da mostrare.");
    return;
  }

  eventi.sort(ordinaPerDataEOrario);

  fotoGalleria.append(...sedi.map(creaFoto));
  schedeSedi.append(...sedi.map((sede) => creaSchedaSede(sede, eventi.filter((evento) => evento.sede_id === sede.id))));

  galleria.hidden = false;
  statoGalleria.hidden = true;
  statoSedi.hidden = true;
  avviaGalleria();
}

caricaSedi();
