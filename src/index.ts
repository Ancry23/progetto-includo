// IncluDO – modello della struttura operativa

// ===================== Interfacce =====================

type LivelloIstruzione = "Nessuno" | "Primaria" | "Secondaria" | "Diploma" | "Laurea";

interface IPartecipante {
  nome: string;
  cognome: string;
  paeseOrigine: string;
  livelloIstruzione: LivelloIstruzione;
  competenzeLinguistiche: string[];
  ambitoInteresse: string;
  iscrivitiCorso(corso: ICorso): void;
}

interface ICorso {
  titolo: string;
  descrizione: string;
  settore: string;
  durataOre: number;
  iscritti: IPartecipante[];
  aggiungiPartecipante(partecipante: IPartecipante): void;
}

interface IAzienda {
  nome: string;
  settore: string;
  descrizione: string;
  posizioniAperte: string[];
  offriPosizione(partecipante: IPartecipante, posizione: string): void;
}

// ===================== Registro delle operazioni =====================

type Esito = "info" | "ok" | "avviso" | "errore";

// Ogni esito viene scritto in console e conservato, così la pagina può mostrarlo
const registro: { tipo: Esito; messaggio: string }[] = [];

function registra(tipo: Esito, messaggio: string): void {
  registro.push({ tipo, messaggio });
  if (tipo === "errore") console.error(messaggio);
  else if (tipo === "avviso") console.warn(messaggio);
  else console.log(messaggio);
}

// ===================== Classi =====================

class Partecipante implements IPartecipante {
  // Corsi a cui il partecipante è iscritto (utile per il riepilogo)
  readonly corsi: ICorso[] = [];
  // Corsi portati a termine: ne basta uno per essere considerato "formato"
  readonly corsiCompletati: ICorso[] = [];

  constructor(
    public nome: string,
    public cognome: string,
    public paeseOrigine: string,
    public livelloIstruzione: LivelloIstruzione,
    public competenzeLinguistiche: string[],
    public ambitoInteresse: string
  ) {}

  get nomeCompleto(): string {
    return `${this.nome} ${this.cognome}`;
  }

  iscrivitiCorso(corso: ICorso): void {
    if (this.corsi.includes(corso)) {
      registra("avviso", `⚠️ ${this.nomeCompleto} è già iscritto/a a "${corso.titolo}".`);
      return;
    }
    corso.aggiungiPartecipante(this);
    // Il corso può rifiutare l'iscrizione (es. è al completo): si registra solo se è andata a buon fine
    if (corso.iscritti.includes(this) && !this.corsi.includes(corso)) {
      this.corsi.push(corso);
    }
  }

  get formato(): boolean {
    return this.corsiCompletati.length > 0;
  }

  completaCorso(corso: ICorso): void {
    if (!this.corsi.includes(corso)) {
      registra("errore", `❌ ${this.nomeCompleto} non è iscritto/a a "${corso.titolo}" e non può completarlo.`);
      return;
    }
    if (this.corsiCompletati.includes(corso)) return; // evita doppioni
    this.corsiCompletati.push(corso);
    registra("ok", `🎓 ${this.nomeCompleto} ha completato "${corso.titolo}".`);
  }
}

class Corso implements ICorso {
  readonly iscritti: IPartecipante[] = [];

  constructor(
    public titolo: string,
    public descrizione: string,
    public settore: string,
    public durataOre: number,
    public postiMassimi: number = 10
  ) {}

  aggiungiPartecipante(partecipante: IPartecipante): void {
    if (this.iscritti.includes(partecipante)) return; // evita doppioni
    if (this.iscritti.length >= this.postiMassimi) {
      registra("errore", `❌ "${this.titolo}" è al completo: ${partecipante.nome} non può essere aggiunto/a.`);
      return;
    }
    this.iscritti.push(partecipante);
    // Se si parte dal corso, aggiorna anche il partecipante
    if (partecipante instanceof Partecipante && !partecipante.corsi.includes(this)) {
      partecipante.corsi.push(this);
    }
    registra("ok", `✅ ${partecipante.nome} ${partecipante.cognome} iscritto/a a "${this.titolo}" (${this.iscritti.length}/${this.postiMassimi}).`);
  }
}

class Azienda implements IAzienda {
  // Storico delle offerte fatte
  readonly offerte: { partecipante: IPartecipante; posizione: string }[] = [];

  constructor(
    public nome: string,
    public settore: string,
    public descrizione: string,
    public posizioniAperte: string[]
  ) {}

  offriPosizione(partecipante: IPartecipante, posizione: string): void {
    // Le offerte sono riservate ai migranti formati
    if (!(partecipante instanceof Partecipante) || !partecipante.formato) {
      registra("errore", `❌ ${this.nome}: ${partecipante.nome} ${partecipante.cognome} non ha ancora completato un corso.`);
      return;
    }
    const indice = this.posizioniAperte.indexOf(posizione);
    if (indice === -1) {
      registra("errore", `❌ ${this.nome}: la posizione "${posizione}" non è disponibile.`);
      return;
    }
    // La posizione viene assegnata e quindi tolta da quelle aperte
    this.posizioniAperte.splice(indice, 1);
    this.offerte.push({ partecipante, posizione });
    registra("ok", `💼 ${this.nome} offre "${posizione}" a ${partecipante.nome} ${partecipante.cognome}.`);
  }
}

// ===================== Istanze di prova =====================

const amina = new Partecipante("Amina", "Diallo", "Senegal", "Secondaria", ["Francese", "Wolof", "Italiano A2"], "Ceramica");
const omar = new Partecipante("Omar", "Haddad", "Siria", "Diploma", ["Arabo", "Inglese", "Italiano B1"], "Falegnameria");
const lina = new Partecipante("Lina", "Tesfaye", "Etiopia", "Primaria", ["Amarico", "Italiano A1"], "Tessitura");

const ceramica = new Corso("Ceramica tradizionale", "Tornio, smaltatura e cottura con i maestri ceramisti del borgo.", "Artigianato", 120, 2);
const falegnameria = new Corso("Falegnameria artigianale", "Lavorazione del legno e restauro di mobili antichi.", "Artigianato", 160);
const tessitura = new Corso("Tessitura a telaio", "Tecniche di tessitura a mano su telai storici.", "Tessile", 100);

const bottegaRossi = new Azienda("Bottega Rossi", "Ceramica", "Laboratorio di ceramica attivo dal 1952.", ["Apprendista ceramista", "Addetto/a smaltatura"]);
const legnoVivo = new Azienda("Legno Vivo", "Falegnameria", "Falegnameria specializzata in restauro.", ["Tirocinio falegname"]);

// ===================== Test =====================

registra("info", "--- Iscrizioni dal partecipante ---");
amina.iscrivitiCorso(ceramica);
omar.iscrivitiCorso(falegnameria);
lina.iscrivitiCorso(tessitura);
amina.iscrivitiCorso(ceramica); // doppia iscrizione → avviso

registra("info", "--- Aggiunta dal corso ---");
ceramica.aggiungiPartecipante(lina);
ceramica.aggiungiPartecipante(omar); // corso pieno → errore
omar.iscrivitiCorso(ceramica); // corso pieno anche dal lato partecipante → errore
console.log(`Corsi di ${omar.nome}: ${omar.corsi.map(c => c.titolo).join(", ")}`); // ceramica non compare

registra("info", "--- Completamento dei corsi ---");
amina.completaCorso(ceramica);
omar.completaCorso(falegnameria);
omar.completaCorso(ceramica); // non iscritto → errore

registra("info", "--- Offerte di lavoro ---");
bottegaRossi.offriPosizione(amina, "Apprendista ceramista");
legnoVivo.offriPosizione(lina, "Tirocinio falegname"); // non ancora formata → errore
legnoVivo.offriPosizione(omar, "Tirocinio falegname");
legnoVivo.offriPosizione(amina, "Tirocinio falegname"); // già assegnata → errore

console.log("--- Riepilogo ---");
for (const c of [ceramica, falegnameria, tessitura]) {
  console.log(`${c.titolo}: ${c.iscritti.map(p => p.nome).join(", ") || "nessun iscritto"}`);
}
console.log(`Posizioni ancora aperte da ${bottegaRossi.nome}:`, bottegaRossi.posizioniAperte);

// ===================== Pagina (solo nel browser) =====================

const descrizioneIstruzione: Record<LivelloIstruzione, string> = {
  Nessuno: "nessun titolo di studio",
  Primaria: "istruzione primaria",
  Secondaria: "istruzione secondaria",
  Diploma: "diploma",
  Laurea: "laurea",
};

function avviaPagina(): void {
  const partecipanti = [amina, omar, lina];
  const corsi = [ceramica, falegnameria, tessitura];
  const aziende = [bottegaRossi, legnoVivo];

  const elemento = <T extends HTMLElement>(id: string): T => {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Elemento #${id} mancante nella pagina`);
    return el as T;
  };
  const sicuro = (testo: string): string =>
    testo.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
  // Riempie un menu a tendina mantenendo, se possibile, la voce già scelta
  const riempi = (select: HTMLSelectElement, voci: string[]): void => {
    const prima = select.value;
    select.innerHTML = voci.map((voce, i) => `<option value="${i}">${sicuro(voce)}</option>`).join("");
    if (prima !== "" && Number(prima) < voci.length) select.value = prima;
  };
  const scelta = (select: HTMLSelectElement): number => Number(select.value);

  // Controlli dei moduli
  const iscrizionePartecipante = elemento<HTMLSelectElement>("iscrizione-partecipante");
  const iscrizioneCorso = elemento<HTMLSelectElement>("iscrizione-corso");
  const completamentoPartecipante = elemento<HTMLSelectElement>("completamento-partecipante");
  const completamentoCorso = elemento<HTMLSelectElement>("completamento-corso");
  const offertaAzienda = elemento<HTMLSelectElement>("offerta-azienda");
  const offertaPosizione = elemento<HTMLSelectElement>("offerta-posizione");
  const offertaPartecipante = elemento<HTMLSelectElement>("offerta-partecipante");
  const offertaInvia = elemento<HTMLButtonElement>("offerta-invia");
  const esito = elemento<HTMLParagraphElement>("esito");

  function aggiornaElenchi(): void {
    const nomi = partecipanti.map(p => p.nomeCompleto);
    const titoli = corsi.map(c => c.titolo);
    riempi(iscrizionePartecipante, nomi);
    riempi(completamentoPartecipante, nomi);
    riempi(offertaPartecipante, nomi);
    riempi(iscrizioneCorso, titoli);
    riempi(completamentoCorso, titoli);
    riempi(offertaAzienda, aziende.map(a => a.nome));
  }

  function aggiornaPosizioni(): void {
    const posizioni = aziende[scelta(offertaAzienda)].posizioniAperte;
    if (posizioni.length === 0) {
      offertaPosizione.innerHTML = `<option value="">Nessuna posizione aperta</option>`;
    } else {
      offertaPosizione.innerHTML = posizioni.map(p => `<option value="${sicuro(p)}">${sicuro(p)}</option>`).join("");
    }
    offertaPosizione.disabled = posizioni.length === 0;
    offertaInvia.disabled = posizioni.length === 0;
  }

  function disegnaCorsi(): void {
    elemento("corsi").innerHTML = corsi.map(corso => {
      const occupati = corso.iscritti.length;
      const posti = Array.from({ length: corso.postiMassimi }, (_, i) =>
        `<span class="posto${i < occupati ? " posto-occupato" : ""}"></span>`).join("");
      const iscritti = corso.iscritti.map(p => {
        const completato = p instanceof Partecipante && p.corsiCompletati.includes(corso);
        return `<li>${sicuro(p.nome)} ${sicuro(p.cognome)}${completato ? ` <span class="nota-completato">completato</span>` : ""}</li>`;
      }).join("");
      return `
        <li class="corso">
          <div class="corso-testa">
            <h3>${sicuro(corso.titolo)}</h3>
            <p class="dettaglio">${sicuro(corso.settore)}, ${corso.durataOre} ore</p>
          </div>
          <p>${sicuro(corso.descrizione)}</p>
          <div class="posti" role="img" aria-label="${occupati} posti occupati su ${corso.postiMassimi}">${posti}</div>
          <p class="dettaglio">${occupati === corso.postiMassimi ? "Corso al completo" : `${occupati} iscritti su ${corso.postiMassimi} posti`}</p>
          ${iscritti ? `<ul class="elenco-nomi">${iscritti}</ul>` : ""}
        </li>`;
    }).join("");
  }

  function disegnaPartecipanti(): void {
    elemento("partecipanti").innerHTML = partecipanti.map(p => {
      const stato = p.formato ? ["formato", "Formazione completata"]
        : p.corsi.length > 0 ? ["in-corso", "In formazione"]
        : ["fermo", "Nessun corso"];
      return `
        <li class="persona">
          <div class="persona-testa">
            <h3>${sicuro(p.nomeCompleto)}</h3>
            <span class="stato stato-${stato[0]}">${stato[1]}</span>
          </div>
          <p class="dettaglio">${sicuro(p.paeseOrigine)}, ${descrizioneIstruzione[p.livelloIstruzione]}</p>
          <dl>
            <dt>Lingue</dt><dd>${p.competenzeLinguistiche.length ? sicuro(p.competenzeLinguistiche.join(", ")) : "non indicate"}</dd>
            <dt>Interesse</dt><dd>${sicuro(p.ambitoInteresse)}</dd>
            <dt>Corsi</dt><dd>${p.corsi.length ? sicuro(p.corsi.map(c => c.titolo).join(", ")) : "nessuno"}</dd>
          </dl>
        </li>`;
    }).join("");
  }

  function disegnaAziende(): void {
    elemento("aziende").innerHTML = aziende.map(a => `
      <li class="azienda">
        <h3>${sicuro(a.nome)}</h3>
        <p class="dettaglio">${sicuro(a.settore)}. ${sicuro(a.descrizione)}</p>
        <h4>Posizioni aperte</h4>
        ${a.posizioniAperte.length
          ? `<ul class="elenco-posizioni">${a.posizioniAperte.map(p => `<li>${sicuro(p)}</li>`).join("")}</ul>`
          : `<p class="vuoto">Tutte le posizioni sono state assegnate.</p>`}
        <h4>Offerte fatte</h4>
        ${a.offerte.length
          ? `<ul class="elenco-offerte">${a.offerte.map(o => `<li>${sicuro(o.posizione)} a ${sicuro(o.partecipante.nome)} ${sicuro(o.partecipante.cognome)}</li>`).join("")}</ul>`
          : `<p class="vuoto">Ancora nessuna offerta.</p>`}
      </li>`).join("");
  }

  function disegnaRegistro(): void {
    const elenco = elemento("registro");
    elenco.innerHTML = registro.map(voce =>
      voce.tipo === "info"
        ? `<li class="voce-titolo">${sicuro(voce.messaggio.replace(/-/g, "").trim())}</li>`
        : `<li class="voce voce-${voce.tipo}">${sicuro(voce.messaggio)}</li>`).join("");
    elenco.scrollTop = elenco.scrollHeight; // mostra le voci più recenti
  }

  function aggiorna(): void {
    disegnaCorsi();
    disegnaPartecipanti();
    disegnaAziende();
    disegnaRegistro();
    aggiornaElenchi();
    aggiornaPosizioni();
  }

  // Esegue un'operazione e mostra il suo esito: sotto il pulsante del modulo, se ne ha uno, altrimenti nel pannello delle operazioni
  let primaOperazione = true;
  function esegui(operazione: () => void, esitoVicino?: HTMLElement): void {
    if (primaOperazione) {
      registra("info", "--- Operazioni dalla pagina ---");
      primaOperazione = false;
    }
    const prima = registro.length;
    operazione();
    const ultima = registro.length > prima ? registro[registro.length - 1] : undefined;
    // Nasconde gli esiti rimasti negli altri moduli
    document.querySelectorAll<HTMLElement>(".esito-modulo").forEach(r => { if (r !== esitoVicino) r.hidden = true; });
    const riquadro = esitoVicino ?? esito;
    riquadro.textContent = ultima ? ultima.messaggio : "Nessuna modifica: l'operazione era già stata fatta.";
    // Cambia solo il colore dell'esito e lascia le altre classi del riquadro
    riquadro.classList.remove("esito-info", "esito-ok", "esito-avviso", "esito-errore");
    riquadro.classList.add(`esito-${ultima ? ultima.tipo : "avviso"}`);
    riquadro.hidden = false;
    aggiorna();
  }

  // Le operazioni partono dal clic sul pulsante: alcuni ambienti, come l'anteprima di CodePen, bloccano l'invio dei moduli
  function alClic(idModulo: string, operazione: () => void): void {
    const modulo = elemento<HTMLFormElement>(idModulo);
    const esitoVicino = modulo.querySelector<HTMLElement>(".esito-modulo") ?? undefined;
    const pulsante = modulo.querySelector("button");
    if (!pulsante) throw new Error(`Pulsante mancante in #${idModulo}`);
    pulsante.addEventListener("click", e => {
      e.preventDefault();
      esegui(operazione, esitoVicino);
    });
    // Il tasto Invio passa dal clic sul pulsante: qui si evita solo il ricaricamento della pagina
    modulo.addEventListener("submit", e => e.preventDefault());
  }

  alClic("form-iscrizione", () => partecipanti[scelta(iscrizionePartecipante)].iscrivitiCorso(corsi[scelta(iscrizioneCorso)]));
  alClic("form-completamento", () => partecipanti[scelta(completamentoPartecipante)].completaCorso(corsi[scelta(completamentoCorso)]));
  alClic("form-offerta", () => aziende[scelta(offertaAzienda)].offriPosizione(partecipanti[scelta(offertaPartecipante)], offertaPosizione.value));
  offertaAzienda.addEventListener("change", aggiornaPosizioni);

  // ----- Nuovi partecipanti, corsi e aziende -----

  const campo = (id: string): string => elemento<HTMLInputElement | HTMLTextAreaElement>(id).value.trim();
  const elencoDaVirgole = (id: string): string[] => campo(id).split(",").map(v => v.trim()).filter(v => v !== "");
  const interoTra = (id: string, minimo: number, massimo: number): number | undefined => {
    const valore = Number(campo(id));
    return campo(id) !== "" && Number.isInteger(valore) && valore >= minimo && valore <= massimo ? valore : undefined;
  };
  const mancanti = (campi: Record<string, string>): string[] =>
    Object.keys(campi).filter(etichetta => campi[etichetta] === "");
  const stessoNome = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();
  const svuota = (idModulo: string): void => elemento<HTMLFormElement>(idModulo).reset();

  const livelloNuovo = elemento<HTMLSelectElement>("nuovo-partecipante-livello");
  livelloNuovo.innerHTML = (Object.keys(descrizioneIstruzione) as LivelloIstruzione[])
    .map(livello => `<option value="${livello}">${livello}</option>`).join("");

  alClic("form-nuovo-partecipante", () => {
    const nome = campo("nuovo-partecipante-nome");
    const cognome = campo("nuovo-partecipante-cognome");
    const paese = campo("nuovo-partecipante-paese");
    const ambito = campo("nuovo-partecipante-ambito");
    const vuoti = mancanti({ nome, cognome, "paese di origine": paese, "ambito di interesse": ambito });
    if (vuoti.length > 0) {
      registra("errore", `❌ Nuovo partecipante: compila ${vuoti.join(", ")}.`);
      return;
    }
    if (partecipanti.some(p => stessoNome(p.nomeCompleto, `${nome} ${cognome}`))) {
      registra("errore", `❌ ${nome} ${cognome} è già tra i partecipanti.`);
      return;
    }
    const livello = livelloNuovo.value as LivelloIstruzione;
    partecipanti.push(new Partecipante(nome, cognome, paese, livello, elencoDaVirgole("nuovo-partecipante-lingue"), ambito));
    registra("ok", `➕ ${nome} ${cognome} aggiunto/a ai partecipanti.`);
    svuota("form-nuovo-partecipante");
  });

  alClic("form-nuovo-corso", () => {
    const titolo = campo("nuovo-corso-titolo");
    const descrizione = campo("nuovo-corso-descrizione");
    const settore = campo("nuovo-corso-settore");
    const vuoti = mancanti({ titolo, descrizione, settore });
    if (vuoti.length > 0) {
      registra("errore", `❌ Nuovo corso: compila ${vuoti.join(", ")}.`);
      return;
    }
    const durata = interoTra("nuovo-corso-durata", 1, 2000);
    if (durata === undefined) {
      registra("errore", "❌ Nuovo corso: la durata deve essere un numero intero di ore, da 1 a 2000.");
      return;
    }
    const posti = interoTra("nuovo-corso-posti", 1, 30);
    if (posti === undefined) {
      registra("errore", "❌ Nuovo corso: i posti devono essere un numero intero, da 1 a 30.");
      return;
    }
    if (corsi.some(c => stessoNome(c.titolo, titolo))) {
      registra("errore", `❌ Esiste già un corso "${titolo}".`);
      return;
    }
    corsi.push(new Corso(titolo, descrizione, settore, durata, posti));
    registra("ok", `➕ Corso "${titolo}" aggiunto (${posti} posti).`);
    svuota("form-nuovo-corso");
  });

  alClic("form-nuova-azienda", () => {
    const nome = campo("nuova-azienda-nome");
    const settore = campo("nuova-azienda-settore");
    const descrizione = campo("nuova-azienda-descrizione");
    const vuoti = mancanti({ nome, settore, descrizione });
    if (vuoti.length > 0) {
      registra("errore", `❌ Nuova azienda: compila ${vuoti.join(", ")}.`);
      return;
    }
    if (aziende.some(a => stessoNome(a.nome, nome))) {
      registra("errore", `❌ ${nome} è già tra le aziende partner.`);
      return;
    }
    const posizioni = elencoDaVirgole("nuova-azienda-posizioni");
    aziende.push(new Azienda(nome, settore, descrizione, posizioni));
    const quante = posizioni.length === 1 ? "1 posizione aperta" : `${posizioni.length} posizioni aperte`;
    registra("ok", `➕ ${nome} aggiunta alle aziende partner (${quante}).`);
    svuota("form-nuova-azienda");
  });

  aggiorna();
}

if (typeof document !== "undefined") {
  avviaPagina();
}
