# Tachistoscopio

Un esercizio di lettura, semplice da preparare. Si scrivono le parole, si scelgono i tempi e la dimensione del carattere. Poi le parole compaiono una alla volta, al centro della pagina.

## Schermate

Su una finestra larga i campi stanno affiancati.

![Pagina di preparazione su schermo largo](docs/screenshots/impostazioni.png)

Sul telefono gli stessi campi stanno uno sotto l'altro.

![Pagina di preparazione sul telefono](docs/screenshots/telefono.png)

Prima di leggere si vede un'anteprima della dimensione. I pulsanti **+** e **−** restano fermi mentre il testo cambia.

![Anteprima della dimensione](docs/screenshots/anteprima.png)

Durante la lettura resta visibile solo la parola, con **Ferma** per interrompere.

![Una parola durante la lettura](docs/screenshots/lettura.png)

## Come si usa

1. Nella prima pagina scrivi parole o sillabe di seguito, separate da una virgola. Maiuscole e minuscole restano come le scrivi: `mela, SOLE, casa`.
2. **Tempo di lettura** è per quanti millisecondi ogni parola resta visibile. All'inizio è mezzo secondo (500 ms).
3. **Intertempo** è la pausa vuota, in millisecondi. Vale prima della prima parola, tra una parola e la successiva, e dopo l'ultima. All'inizio è 400 ms.
4. **Dimensione del carattere** si regola con la barra. L'anteprima sotto mostra la prima parola.
5. **Ordine casuale** mescola l'elenco a ogni avvio.
6. **Avvia la lettura** apre la pagina di lettura.
7. Da lì si può ancora ingrandire o rimpicciolire il testo, poi premere **Inizia**.
8. A fine elenco compare **Lettura terminata**, con **Ripeti** e **Modifica le parole**.

**Ferma**, o il tasto Esc, interrompe la sequenza e torna all'anteprima.

Le impostazioni restano salvate in questo browser, su questo dispositivo.

## Sul telefono, come un'app

Il sito si può aggiungere alla schermata Home. L'icona è un quadrato verde con **Aa**. Aprendola, la pagina occupa lo schermo senza la barra del browser.

Su iPhone, in Safari: condividi, poi **Aggiungi a Home**.

Su Android, in Chrome: menu del browser, poi **Installa app** o **Aggiungi a schermata Home**.

## In locale

```bash
pnpm install
pnpm dev
```

Poi apri [http://localhost:5174/](http://localhost:5174/). Sulla stessa rete il telefono può usare l'indirizzo che Vite stampa accanto a `Network`.

## Pubblicare

Copia `.env.deploy.example` in `.env.deploy` e inserisci i dati FTP. Il file con le credenziali non va committato.

```bash
pnpm bad
```

Il comando compila il sito e carica la cartella `dist` nella directory indicata da `FTP_REMOTE_DIR`.
