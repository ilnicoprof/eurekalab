/* Allenamento INVALSI: i quesiti del prof (questo elenco si modifica a mano).
   Ogni quesito è una riga così (i campi tra parentesi quadre sono facoltativi):
   {id:"c3-001", classe:"3ª", ambito:"Spazio e figure", [capitolo:"Circonferenza e cerchio",]
    tipo:"multipla", testo:"…", [figura:"immagini/invalsi/c3-001.png" oppure "<svg …>…</svg>",] …, [spiegazione:"…"]}

   ambito: "Numeri", "Spazio e figure", "Relazioni e funzioni", "Dati e previsioni"
   tipo e campi della risposta:
   - "multipla"  opzioni:["…", "…", "…", "…"], giusta:0           (0 = A, 1 = B, 2 = C, 3 = D)
   - "vf"        righe:[{t:"…", v:true}, {t:"…", v:false}]        (tabella vero/falso)
   - "numero"    giusta:12.5, [tolleranza:0.1,] [unita:"cm"]       (risposta numerica da scrivere)
   - "completa"  testo con ___ al posto di ogni spazio, giuste:["5", "12"]   (uno per ogni ___)
   - "aperta"    soluzione:"…"                                     (risposta da argomentare: lo studente
                                                                    confronta con la soluzione e si autovaluta)
   Nel testo: \n va a capo; ^2 e ^3 diventano ² e ³.
*/
/* figure disegnate in SVG (colori fissi su fondo bianco, così si leggono anche con il tema scuro) */
const FIG = (() => {
  const F = 'font-family="Nunito, Arial, sans-serif"', INK = "#1E2A44";
  const t = (x, y, s, o = "") => `<text x="${x}" y="${y}" ${F}${o.includes("font-size") ? "" : ' font-size="15"'}${o.includes("fill=") ? "" : ` fill="${INK}"`} dominant-baseline="central" ${o}>${s}</text>`;
  /* tabella: intestazione + righe, colonne di larghezza data */
  function tabella(intest, righe, larg, etichetta, colIntest = "#E6EEF7"){
    const H = 30, W = larg.reduce((a, b) => a + b, 0), xs = larg.map((_, i) => larg.slice(0, i).reduce((a, b) => a + b, 0));
    const riga = (celle, y, fondo, grassetto) => celle.map((c, i) => `<rect x="${xs[i] + 1}" y="${y}" width="${larg[i]}" height="${H}" fill="${fondo}" stroke="${INK}" stroke-width="1.5"/>`
      + t(xs[i] + 1 + larg[i] / 2, y + H / 2, c, `text-anchor="middle"${grassetto ? ' font-weight="800"' : ""}`)).join("");
    return `<svg viewBox="0 0 ${W + 2} ${(righe.length + 1) * H + 2}" width="${W + 2}" role="img" aria-label="${etichetta}"><rect width="${W + 2}" height="${(righe.length + 1) * H + 2}" fill="#FFFFFF"/>`
      + riga(intest, 1, colIntest, true) + righe.map((r, i) => riga(r, 1 + (i + 1) * H, "#FFFFFF", false)).join("") + `</svg>`;
  }
  /* la retta dei numeri con n³ a sinistra di n² */
  const retta = `<svg viewBox="0 0 360 70" width="360" role="img" aria-label="Retta dei numeri: n alla terza è a sinistra di n al quadrato"><rect width="360" height="70" fill="#FFFFFF"/>
    <path d="M10 26H70" stroke="${INK}" stroke-width="2" stroke-dasharray="8 7"/><path d="M76 26H336" stroke="${INK}" stroke-width="2"/><path d="M330 19l12 7-12 7z" fill="${INK}"/>
    <circle cx="90" cy="26" r="5" fill="${INK}"/><circle cx="262" cy="26" r="5" fill="${INK}"/>
    ${t(90, 50, "n³", 'text-anchor="middle" font-weight="800" font-style="italic" font-size="17"')}${t(262, 50, "n²", 'text-anchor="middle" font-weight="800" font-style="italic" font-size="17"')}</svg>`;
  /* il profilo dei tre laghi: altitudini in metri, 0 = livello del mare */
  const Y = v => +(50 + (340 - v) * 0.36).toFixed(1);
  const laghi = [
    {n:["Lago", "Maggiore"], a:105, b:195, f:150, s:193, p:-179},
    {n:["Lago", "di Lugano"], a:240, b:300, f:270, s:271, p:-17, prof:"prof. 288 m"},
    {n:["Lago", "di Como"], a:330, b:404, f:367, s:197, p:-228, prof:"prof. 425 m"}
  ];
  const terra = [[52, Y(215)], [80, Y(245)], ...laghi.flatMap((l, i) => [[l.a, Y(l.s)], [l.f, Y(l.p)], [l.b, Y(l.s)], ...(i < 2 ? [[(l.b + laghi[i + 1].a) / 2, Y(305)]] : [])]), [418, Y(225)], [446, Y(0)], [488, Y(-115)], [488, 298], [52, 298]];
  const lagoSVG = laghi.map(l => `<path d="M${l.a} ${Y(l.s)}L${l.f} ${Y(l.p)}L${l.b} ${Y(l.s)}Z" fill="#C9CED6"/>`).join("");
  const scritte = laghi.map(l => {
    const cx = (l.a + l.b) / 2;
    return t(cx, 12, l.n[0], 'text-anchor="middle" font-size="14"') + t(cx, 32, l.n[1], 'text-anchor="middle" font-size="14"')
      + `<path d="M${l.a - 6} ${Y(l.s)}H${l.b + 6}" stroke="${INK}" stroke-width="1.2" stroke-dasharray="4 3"/>`
      + t(cx, Y(l.s) - 9, `${l.s} m`, 'text-anchor="middle" font-weight="800" font-size="14"')
      + `<circle cx="${l.f}" cy="${Y(l.p)}" r="3.5" fill="#FFFFFF"/>` + t(l.f + 7, Y(l.p) + 11, `${l.p} m`.replace("-", "−"), 'font-weight="800" font-size="14" fill="#FFFFFF"')
      + (l.prof ? `<text x="${l.f}" y="${Y(l.s) + 8}" ${F} font-size="12" fill="${INK}" text-anchor="end" dominant-baseline="central" transform="rotate(-90 ${l.f} ${Y(l.s) + 8})">${l.prof}</text>` : "");
  }).join("");
  const scala = [200, 100, 0, -100, -200, -300].map(v => t(46, Y(v), (v > 0 ? "+" : "") + String(v).replace("-", "−"), 'text-anchor="end" font-weight="800" font-size="13"')).join("");
  const profilo = `<svg viewBox="0 0 492 300" width="492" style="min-width:430px" role="img" aria-label="Profilo dei laghi Maggiore, di Lugano e di Como: altitudine della superficie e del punto più profondo"><rect width="492" height="300" fill="#FFFFFF"/>
    ${lagoSVG}<path d="M446 ${Y(0)}H488V${Y(-115)}Z" fill="#C9CED6"/>
    <path d="M${terra.map(p => p.join(" ")).join("L")}Z" fill="#1E2A44"/>
    <path d="M52 ${Y(0)}H488" stroke="#8A93A3" stroke-width="1.2"/>${scala}${scritte}${t(470, Y(0) - 12, "Mare", 'text-anchor="middle" font-weight="800" font-size="13"')}
    <rect x="1" y="1" width="490" height="298" fill="none" stroke="${INK}" stroke-width="1.5"/></svg>`;
  return {
    meteo: tabella(["Città, tempo", "Temperatura"], [["Atene, soleggiato", "9°"], ["Berlino, pioggia", "2°"], ["Oslo, nuvoloso", "−8°"], ["Londra, neve", "−2°"], ["Roma, soleggiato", "7°"], ["Belgrado, coperto", "−3°"], ["Amsterdam, neve", "0°"]], [190, 110], "Bollettino meteorologico: temperature di sette città", "#FFF1B8"),
    minime: tabella(["Città", "Temperatura"], [["Trieste", "−11 °C"], ["Bologna", "−2 °C"], ["Milano", "−3 °C"], ["Torino", "−4 °C"], ["Roma", "+1 °C"]], [130, 130], "Temperature minime di cinque città italiane"),
    amiche: tabella(["Amica", "Calcolo"], [["Amina", "25 · (−3) · 10"], ["Beatrice", "25 · 3 · (−10)"], ["Carla", "25 · (−3) + 25 · 10"], ["Denise", "20 · (−30) + 5 · (−30)"]], [110, 220], "Il calcolo di ciascuna delle quattro amiche"),
    retta, profilo
  };
})();

const QUESITI = [
  /* ===== Numeri relativi · 3ª media (simulazione da www.giuseppestablum.it) ===== */
  {id:"nr-01", classe:"3ª", ambito:"Numeri", capitolo:"Numeri relativi", tipo:"multipla",
   testo:"In un rifugio di alta montagna, il 31 marzo alle ore 6:00, è stata registrata una temperatura di 8 gradi sotto lo zero; alle ore 15:00 la temperatura era salita di 12 gradi, mentre alle ore 22:00 era scesa di 14 gradi rispetto alle ore 15:00.\nQuale delle seguenti espressioni permette di calcolare la temperatura alle ore 22:00?",
   opzioni:["(−8) + (−12) − (−14)", "(−8) + (+12) − (−14)", "(−8) − (+12) − (+14)", "(−8) + (+12) − (+14)"], giusta:3,
   spiegazione:"Si parte da −8; salire di 12 vuol dire + (+12); scendere di 14 vuol dire − (+14). Il risultato è −8 + 12 − 14 = −10 °C."},
  {id:"nr-02", classe:"3ª", ambito:"Numeri", capitolo:"Numeri relativi", tipo:"multipla",
   testo:"Quanto vale la potenza (−4)^2?", opzioni:["−16", "−8", "8", "16"], giusta:3,
   spiegazione:"(−4)² = (−4) · (−4) = +16: una potenza con base negativa ed esponente pari è positiva."},
  {id:"nr-03", classe:"3ª", ambito:"Numeri", capitolo:"Numeri relativi", tipo:"multipla",
   testo:"Antonio e Giada partecipano a una gara a quiz. Per ogni risposta esatta si assegnano due punti, mentre per ogni risposta sbagliata si toglie un punto.\n• Antonio ha dato 11 risposte esatte e 9 sbagliate;\n• Giada ha dato 6 risposte esatte e 14 sbagliate.\nQuali sono i punteggi finali dei due ragazzi?",
   opzioni:["+13; +2", "+13; −2", "+2; +8", "+2; −8"], giusta:1,
   spiegazione:"Antonio: 11 · (+2) + 9 · (−1) = 22 − 9 = +13. Giada: 6 · (+2) + 14 · (−1) = 12 − 14 = −2."},
  {id:"nr-04", classe:"3ª", ambito:"Numeri", capitolo:"Numeri relativi", tipo:"multipla",
   testo:"Se x = −3, qual è il valore di −3x?", opzioni:["−9", "−6", "−1", "1", "9"], giusta:4,
   spiegazione:"−3x vuol dire (−3) · x = (−3) · (−3) = +9: meno per meno fa più."},
  {id:"nr-05", classe:"3ª", ambito:"Numeri", capitolo:"Numeri relativi", tipo:"multipla", figura:FIG.meteo,
   testo:"Leggi attentamente la tabella. Quale tra le seguenti affermazioni è falsa?",
   opzioni:["Ad Atene ci sono 11° in più che a Londra.", "A Roma ci sono 10° in più che a Belgrado.", "A Oslo ci sono 11° in meno che a Belgrado.", "Ad Amsterdam ci sono 8° in più che a Oslo."], giusta:2,
   spiegazione:"Oslo −8°, Belgrado −3°: la differenza è −3 − (−8) = 5°, non 11°. Le altre sono vere: 9 − (−2) = 11, 7 − (−3) = 10, 0 − (−8) = 8."},
  {id:"nr-06", classe:"3ª", ambito:"Numeri", capitolo:"Numeri relativi", tipo:"multipla",
   testo:"Che valore ha la potenza (−5)^3?", opzioni:["−15", "−125", "+125", "+15"], giusta:1,
   spiegazione:"(−5)³ = (−5) · (−5) · (−5) = −125: con base negativa ed esponente dispari il risultato è negativo."},
  {id:"nr-07", classe:"3ª", ambito:"Numeri", capitolo:"Numeri relativi", tipo:"multipla",
   testo:"Nel freezer la temperatura è −18 °C, mentre nel frigorifero la temperatura è di +4 °C. Che differenza di temperatura c'è tra i due scomparti?",
   opzioni:["22 °C", "26 °C", "18 °C", "14 °C"], giusta:0,
   spiegazione:"(+4) − (−18) = 4 + 18 = 22 °C: sulla retta dei numeri da −18 a 0 ci sono 18 gradi, poi altri 4 fino a +4."},
  {id:"nr-08", classe:"3ª", ambito:"Numeri", capitolo:"Numeri relativi", tipo:"multipla", figura:FIG.minime,
   testo:"Queste sono le temperature minime registrate in alcune città italiane. Quale città ha la temperatura minima più vicina allo zero?",
   opzioni:["Trieste", "Bologna", "Milano", "Roma"], giusta:3,
   spiegazione:"Conta la distanza dallo zero, cioè il valore assoluto: Roma +1 °C è a 1 grado dallo zero, Bologna −2 °C a 2 gradi."},
  {id:"nr-09", classe:"3ª", ambito:"Numeri", capitolo:"Numeri relativi", tipo:"multipla",
   testo:"Se n è un numero intero negativo, quale fra i seguenti è il numero più grande?", opzioni:["3 + n", "3 × n", "3 − n", "3 : n"], giusta:2,
   spiegazione:"Prova con n = −2: 3 + n = 1, 3 × n = −6, 3 − n = 3 + 2 = 5, 3 : n = −1,5. Togliere un numero negativo fa aumentare."},
  {id:"nr-10", classe:"3ª", ambito:"Numeri", capitolo:"Numeri relativi", tipo:"multipla", figura:FIG.amiche,
   testo:"Quattro amiche devono eseguire la moltiplicazione 25 · (−30). Per trovare il risultato ognuna svolge il calcolo in modo diverso, come nella tabella.\nChi ha svolto il calcolo in modo NON corretto?",
   opzioni:["Amina", "Beatrice", "Carla", "Denise"], giusta:2,
   spiegazione:"25 · (−30) = −750. Amina e Beatrice scompongono −30 in (−3) · 10 e 3 · (−10); Denise scompone 25 in 20 + 5. Carla invece fa 25 · (−3) + 25 · 10 = −75 + 250 = 175: ha sommato al posto di moltiplicare."},
  {id:"nr-11", classe:"3ª", ambito:"Numeri", capitolo:"Numeri relativi", tipo:"vf", figura:FIG.retta,
   testo:"Sulla retta dei numeri sono ordinate due potenze di un numero razionale n.\nIndica se ciascuna delle seguenti affermazioni è vera (V) o falsa (F).",
   righe:[{t:"Il valore di n può essere +1/2", v:true}, {t:"Il valore di n può essere −1/2", v:true}, {t:"Il valore di n può essere +3/2", v:false}, {t:"Il valore di n può essere −3/2", v:true}],
   spiegazione:"Calcola le due potenze. n = +1/2: n³ = 1/8 < n² = 1/4. n = −1/2: n³ = −1/8, negativo, < 1/4. n = +3/2: n³ = 27/8 > n² = 9/4, quindi falsa. n = −3/2: n³ = −27/8, negativo, < 9/4."},
  {id:"nr-12", classe:"3ª", ambito:"Numeri", capitolo:"Numeri relativi", tipo:"vf", figura:FIG.profilo,
   testo:"Il grafico rappresenta alcune caratteristiche fisiche di tre laghi: l'altitudine della superficie e quella del punto più profondo.\nIndica se ciascuna delle seguenti affermazioni è vera (V) o falsa (F).",
   righe:[{t:"La linea dello zero rappresenta il livello del mare", v:true}, {t:"La profondità del Lago Maggiore è 372 m", v:true},
     {t:"La differenza di altitudine tra la superficie del lago di Lugano e quella del lago di Como è di 74 m", v:true},
     {t:"Il punto più profondo del Lago di Como è 228 m al di sotto del punto più profondo del Lago di Lugano", v:false},
     {t:"La superficie del Lago di Como è a 425 m sopra il livello del mare", v:false}],
   spiegazione:"Profondità del Maggiore: 193 − (−179) = 372 m. Lugano − Como in superficie: 271 − 197 = 74 m. Fondali: −17 − (−228) = 211 m, non 228. La superficie del Lago di Como è a 197 m: 425 m è la sua profondità."},
  {id:"nr-13", classe:"3ª", ambito:"Numeri", capitolo:"Numeri relativi", tipo:"multipla",
   testo:"Quale numero diviso per −6 dà come risultato 12?", opzioni:["−72", "−2", "2", "72"], giusta:0,
   spiegazione:"Si fa la prova al contrario: 12 · (−6) = −72. Infatti (−72) : (−6) = +12."}
];
