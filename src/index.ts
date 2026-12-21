// IncluDO – modello della struttura operativa
// File unico: si può incollare così com'è nella tab "JS" di CodePen (preprocessore TypeScript).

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
      console.warn(`⚠️ ${this.nomeCompleto} è già iscritto/a a "${corso.titolo}".`);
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
      console.error(`❌ ${this.nomeCompleto} non è iscritto/a a "${corso.titolo}" e non può completarlo.`);
      return;
    }
    if (this.corsiCompletati.includes(corso)) return; // evita doppioni
    this.corsiCompletati.push(corso);
    console.log(`🎓 ${this.nomeCompleto} ha completato "${corso.titolo}".`);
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
      console.error(`❌ "${this.titolo}" è al completo: ${partecipante.nome} non può essere aggiunto/a.`);
      return;
    }
    this.iscritti.push(partecipante);
    // Se si parte dal corso, aggiorna anche il partecipante
    if (partecipante instanceof Partecipante && !partecipante.corsi.includes(this)) {
      partecipante.corsi.push(this);
    }
    console.log(`✅ ${partecipante.nome} ${partecipante.cognome} iscritto/a a "${this.titolo}" (${this.iscritti.length}/${this.postiMassimi}).`);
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
      console.error(`❌ ${this.nome}: ${partecipante.nome} ${partecipante.cognome} non ha ancora completato un corso.`);
      return;
    }
    const indice = this.posizioniAperte.indexOf(posizione);
    if (indice === -1) {
      console.error(`❌ ${this.nome}: la posizione "${posizione}" non è disponibile.`);
      return;
    }
    // La posizione viene assegnata e quindi tolta da quelle aperte
    this.posizioniAperte.splice(indice, 1);
    this.offerte.push({ partecipante, posizione });
    console.log(`💼 ${this.nome} offre "${posizione}" a ${partecipante.nome} ${partecipante.cognome}.`);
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

console.log("--- Iscrizioni dal partecipante ---");
amina.iscrivitiCorso(ceramica);
omar.iscrivitiCorso(falegnameria);
lina.iscrivitiCorso(tessitura);
amina.iscrivitiCorso(ceramica); // doppia iscrizione → avviso

console.log("--- Aggiunta dal corso ---");
ceramica.aggiungiPartecipante(lina);
ceramica.aggiungiPartecipante(omar); // corso pieno → errore
omar.iscrivitiCorso(ceramica); // corso pieno anche dal lato partecipante → errore
console.log(`Corsi di ${omar.nome}: ${omar.corsi.map(c => c.titolo).join(", ")}`); // ceramica non compare

console.log("--- Completamento dei corsi ---");
amina.completaCorso(ceramica);
omar.completaCorso(falegnameria);
omar.completaCorso(ceramica); // non iscritto → errore

console.log("--- Offerte di lavoro ---");
bottegaRossi.offriPosizione(amina, "Apprendista ceramista");
legnoVivo.offriPosizione(lina, "Tirocinio falegname"); // non ancora formata → errore
legnoVivo.offriPosizione(omar, "Tirocinio falegname");
legnoVivo.offriPosizione(amina, "Tirocinio falegname"); // già assegnata → errore

console.log("--- Riepilogo ---");
for (const c of [ceramica, falegnameria, tessitura]) {
  console.log(`${c.titolo}: ${c.iscritti.map(p => p.nome).join(", ") || "nessun iscritto"}`);
}
console.log(`Posizioni ancora aperte da ${bottegaRossi.nome}:`, bottegaRossi.posizioniAperte);
