# IncluDO

Modello in TypeScript della struttura operativa di **IncluDO**, centro di formazione che insegna mestieri artigianali tradizionali a migranti e persone svantaggiate e li mette in contatto con aziende partner.

## Struttura

| Elemento | Ruolo |
|---|---|
| `IPartecipante` / `Partecipante` | Migrante iscritto ai programmi; metodo `iscrivitiCorso(corso)`; la classe aggiunge `completaCorso(corso)` |
| `ICorso` / `Corso` | Corso di formazione; metodo `aggiungiPartecipante(partecipante)` |
| `IAzienda` / `Azienda` | Azienda partner; metodo `offriPosizione(partecipante, posizione)` |

Tutto il codice è in `src/index.ts` (un solo file, così si incolla facilmente su CodePen).

### Scelte progettuali
- **Relazione sincronizzata**: iscriversi da `Partecipante` o aggiungere da `Corso` aggiorna entrambi i lati, senza doppioni.
- **Posti limitati**: ogni corso ha `postiMassimi` (default 10); oltre il limite l'iscrizione viene rifiutata e non risulta né nel corso né nel partecipante.
- **Offerte solo a chi è formato**: un'azienda può offrire una posizione solo a chi ha completato almeno un corso.
- **Posizioni assegnate**: quando un'azienda offre una posizione, questa esce da `posizioniAperte`; offrire una posizione inesistente dà errore.
- **Livello di istruzione** come tipo unione, per evitare valori non validi.

## Installazione e uso

Requisiti: Node.js 18+.

```bash
git clone https://github.com/Ancry23/progetto-includo.git
cd progetto-includo
npm install
npm start      # compila con tsc ed esegue dist/index.js
```

L'output in console mostra iscrizioni, corsi completati, casi di errore e offerte di lavoro.

### Configurazione

Non servono variabili d'ambiente. Le opzioni di compilazione sono in `tsconfig.json`: modalità `strict`, target ES2020, output in `dist/`.

## Link
- Repository: https://github.com/Ancry23/progetto-includo
- CodePen: https://codepen.io/Ancry23/pen/vEZBGVq
- Presentazione PDF: _da aggiungere_
