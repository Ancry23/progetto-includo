# IncluDO

Modello in TypeScript della struttura operativa di **IncluDO**, centro di formazione che insegna mestieri artigianali tradizionali a migranti e persone svantaggiate e li mette in contatto con aziende partner.

Il modello si usa in due modi: da terminale, con gli esiti in console, oppure da una pagina web che mostra corsi, partecipanti e aziende e permette di fare le operazioni e di aggiungere nuovi dati.

## Struttura

| Elemento | Ruolo |
|---|---|
| `IPartecipante` / `Partecipante` | Migrante iscritto ai programmi; metodo `iscrivitiCorso(corso)`; la classe aggiunge `completaCorso(corso)` |
| `ICorso` / `Corso` | Corso di formazione; metodo `aggiungiPartecipante(partecipante)` |
| `IAzienda` / `Azienda` | Azienda partner; metodo `offriPosizione(partecipante, posizione)` |

| File | Contenuto |
|---|---|
| `src/index.ts` | Interfacce, classi, scenario di prova e logica della pagina |
| `index.html` | Struttura della pagina |
| `style.css` | Stile della pagina |

### Scelte progettuali
- **Relazione sincronizzata**: iscriversi da `Partecipante` o aggiungere da `Corso` aggiorna entrambi i lati, senza doppioni.
- **Posti limitati**: ogni corso ha `postiMassimi` (default 10); oltre il limite l'iscrizione viene rifiutata e non risulta né nel corso né nel partecipante.
- **Offerte solo a chi è formato**: un'azienda può offrire una posizione solo a chi ha completato almeno un corso.
- **Posizioni assegnate**: quando un'azienda offre una posizione, questa esce da `posizioniAperte`; offrire una posizione inesistente dà errore.
- **Livello di istruzione** come tipo unione, per evitare valori non validi.
- **Registro delle operazioni**: ogni esito passa da un'unica funzione, `registra`, che lo scrive in console e lo conserva per la pagina. Il modello resta lo stesso nei due usi.
- **Nuovi dati dalla pagina**: si possono aggiungere partecipanti, corsi e aziende. I campi vengono controllati (obbligatori, numeri interi, nessun doppione) e i nuovi oggetti si creano con le stesse classi del modello. Restano finché la pagina è aperta: non c'è un database.
- **Pagina senza librerie**: TypeScript e DOM, senza framework. La logica della pagina parte solo se esiste `document`, quindi lo stesso file funziona anche con Node.
- **Stile**: i colori richiamano i materiali dei mestieri insegnati (indaco dei tessuti, ocra degli smalti, oliva del legno) e i posti di ogni corso sono disegnati come punti di cucitura, pieni se occupati.

## Installazione e uso

Requisiti: Node.js 18+.

```bash
git clone https://github.com/Ancry23/progetto-includo.git
cd progetto-includo
npm install
npm start      # compila con tsc ed esegue dist/index.js
```

L'output in console mostra iscrizioni, corsi completati, casi di errore e offerte di lavoro.

### Pagina nel browser

```bash
npm run build  # compila src/index.ts in dist/index.js
```

Poi apri `index.html` nel browser. La pagina parte dallo stato dello scenario di prova: da lì si possono iscrivere partecipanti, segnare corsi come completati, offrire posizioni e aggiungere nuovi partecipanti, corsi e aziende. Ogni esito compare sotto i moduli e nel registro.

### Configurazione

Non servono variabili d'ambiente. Le opzioni di compilazione sono in `tsconfig.json`: modalità `strict`, target ES2020, librerie `ES2020` e `DOM`, output in `dist/`.

## Link
- Repository: https://github.com/Ancry23/progetto-includo
- CodePen: https://codepen.io/Ancry23/pen/vEZBGVq
