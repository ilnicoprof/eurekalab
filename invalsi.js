/* Allenamento INVALSI: i quesiti del prof (questo elenco si modifica a mano).
   Ogni quesito è una riga così (i campi tra parentesi quadre sono facoltativi):
   {id:"c3-001", classe:"3ª", ambito:"Spazio e figure", [capitolo:"Circonferenza e cerchio",]
    tipo:"multipla", testo:"…", [figura:"immagini/invalsi/c3-001.png" oppure "<svg …>…</svg>",] …, [spiegazione:"…"]}

   ambito: "Numeri", "Spazio e figure", "Relazioni e funzioni", "Dati e previsioni"
   tipo e campi della risposta:
   - "multipla"  opzioni:["…", "…", "…", "…"], giusta:0           (0 = A, 1 = B, 2 = C, 3 = D)
   - "vf"        righe:[{t:"…", v:true}, {t:"…", v:false}]        (tabella vero/falso)
   - "numero"    giusta:12.5, [tolleranza:0.1,] [unita:"cm"]       (risposta numerica da scrivere)
                 [scritta:"37/75"] se la risposta è una frazione: si mostra così e si accetta anche scritta come frazione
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

/* figure di geometria (circonferenza e cerchio): un piccolo kit per disegnare punti, segmenti, archi e angoli */
const GEO = (() => {
  const INK = "#1E2A44", F = 'font-family="Nunito, Arial, sans-serif"', R = Math.PI / 180;
  const svg = (w, h, et, dentro) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" role="img" aria-label="${et}"><rect width="${w}" height="${h}" fill="#FFFFFF"/>${dentro}</svg>`;
  const su = (c, r, a) => [+(c[0] + r * Math.cos(a * R)).toFixed(1), +(c[1] - r * Math.sin(a * R)).toFixed(1)];   /* punto sulla circonferenza, angolo in gradi */
  const cerchio = (c, r, extra = "") => `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="none" stroke="${INK}" stroke-width="2" ${extra}/>`;
  const seg = (p, q, extra = "") => `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${INK}" stroke-width="2" stroke-linecap="round" ${extra}/>`;
  const pt = p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.2" fill="${INK}"/>`;
  const lab = (p, s, dx = 0, dy = 0, extra = "") => `<text x="${+(p[0] + dx).toFixed(1)}" y="${+(p[1] + dy).toFixed(1)}" ${F} font-size="15" font-weight="800" fill="${INK}" text-anchor="middle" dominant-baseline="central" stroke="#FFFFFF" stroke-width="4" paint-order="stroke" ${extra}>${s}</text>`;
  /* etichetta di un punto della circonferenza, spinta in fuori lungo il raggio */
  const fuori = (c, r, a, s, d = 16) => lab(su(c, r + d, a), s);
  /* l'archetto che segna l'angolo in V tra le direzioni verso p e verso q */
  function angolo(v, p, q, r = 22, colore = INK){
    const a1 = Math.atan2(p[1] - v[1], p[0] - v[0]), a2 = Math.atan2(q[1] - v[1], q[0] - v[0]);
    let d = a2 - a1; while(d <= -Math.PI) d += 2 * Math.PI; while(d > Math.PI) d -= 2 * Math.PI;
    const s = [v[0] + r * Math.cos(a1), v[1] + r * Math.sin(a1)], e = [v[0] + r * Math.cos(a1 + d), v[1] + r * Math.sin(a1 + d)];
    return `<path d="M${s[0].toFixed(1)} ${s[1].toFixed(1)}A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${e[0].toFixed(1)} ${e[1].toFixed(1)}" fill="none" stroke="${colore}" stroke-width="1.8"/>`;
  }
  /* arco di circonferenza tra due angoli (in gradi, verso antiorario) */
  function arco(c, r, a1, a2, extra = ""){
    const s = su(c, r, a1), e = su(c, r, a2), grande = ((a2 - a1 + 360) % 360) > 180 ? 1 : 0;
    return `<path d="M${s[0]} ${s[1]}A${r} ${r} 0 ${grande} 0 ${e[0]} ${e[1]}" fill="none" stroke="${INK}" stroke-width="2" ${extra}/>`;
  }
  const fig = {};
  { /* 1: trapezio ABCD nella semicirconferenza */
    const c = [150, 150], r = 110, A = su(c, r, 180), B = su(c, r, 0), C = su(c, r, 60), D = su(c, r, 120);
    fig.c01 = svg(300, 285, "Circonferenza di centro O con il diametro AB e le corde AD, DC, CB", cerchio(c, r) + seg(A, B) + seg(A, D) + seg(D, C) + seg(C, B)
      + [A, B, C, D, c].map(pt).join("") + lab(A, "A", -14, 0) + lab(B, "B", 14, 0) + lab(c, "O", 0, 16) + fuori(c, r, 120, "D") + fuori(c, r, 60, "C")); }
  { /* 2: triangolo con un lato che passa per il centro */
    const c = [150, 150], r = 110, A = su(c, r, 150), B = su(c, r, -30), C = su(c, r, 118);
    fig.c02 = svg(300, 290, "Triangolo ABC inscritto in una circonferenza di centro O; il lato AB passa per O", cerchio(c, r) + seg(A, B) + seg(A, C) + seg(C, B)
      + [A, B, C].map(pt).join("") + `<circle cx="${c[0]}" cy="${c[1]}" r="3.2" fill="#D7263D"/>` + fuori(c, r, 150, "A") + fuori(c, r, -30, "B") + fuori(c, r, 118, "C") + lab(c, "O", -6, 17)); }
  { /* 3: angolo al centro e angolo alla circonferenza */
    const c = [150, 150], r = 115, A = su(c, r, 90), B = su(c, r, 210), C = su(c, r, -30);
    fig.c03 = svg(300, 290, "Triangolo isoscele inscritto con vertice A; dal centro O partono due raggi verso gli estremi della base; l'angolo tra la base e un raggio è 30 gradi",
      cerchio(c, r) + seg(A, B) + seg(A, C) + seg(B, C) + seg(c, B) + seg(c, C) + angolo(A, B, C, 30) + angolo(c, B, C, 22) + angolo(B, C, c, 34)
      + [A, B, C, c].map(pt).join("") + fuori(c, r, 90, "A") + lab(c, "O", 0, -16) + lab(B, "30°", 58, -12, 'font-size="13"')); }
  { /* 4: rettangolo ABCD con B nel centro e D sulla circonferenza */
    const c = [150, 150], r = 110, D = su(c, r, 120), A = [D[0], 150], C = [150, D[1]];
    fig.c04 = svg(300, 285, "Circonferenza con due diametri perpendicolari; rettangolo ABCD con B nel centro e D sulla circonferenza; è tracciata la diagonale AC",
      cerchio(c, r) + seg([40, 150], [260, 150], 'stroke-width="1.4"') + seg([150, 40], [150, 260], 'stroke-width="1.4"') + seg(A, D) + seg(D, C) + seg(A, C)
      + [A, c, C, D].map(pt).join("") + lab(A, "A", -4, 16) + lab(c, "B", 12, 14) + lab(C, "C", 14, -6) + lab(D, "D", -12, -12)); }
  { /* 5: due archi con lo stesso raggio, centri A e B */
    const A = [60, 262], B = [170, 262], rr = 55 / Math.cos(70 * R), C = [115, +(262 - 55 * Math.tan(70 * R)).toFixed(1)];
    fig.c05 = svg(270, 300, "Segmento AB; due archi con lo stesso raggio e centri in A e in B si incontrano nel punto C; è tracciato il segmento BC e segnato l'angolo in B",
      arco(A, rr, 40, 100) + arco(B, rr, 80, 140) + seg(A, B) + seg(B, C) + angolo(B, A, C, 20) + [A, B, C].map(pt).join("")
      + lab(A, "A", 0, 17) + lab(B, "B", 0, 17) + lab(C, "C", 0, -17)); }
  { /* 6: quarto di cerchio di raggio 10 con il rettangolo */
    const O = [40, 240], r = 200, T = [140, +(240 - Math.sqrt(r * r - 100 * 100)).toFixed(1)];
    fig.c06 = svg(270, 275, "Quarto di cerchio; dentro un rettangolo con un vertice nel centro e il vertice opposto sull'arco; la base è divisa in due parti da 5",
      arco(O, r, 0, 90) + seg(O, [240, 240]) + seg(O, [40, 40]) + `<rect x="40" y="${T[1]}" width="100" height="${(240 - T[1]).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="2"/>`
      + seg([40, T[1]], [140, 240]) + lab([90, 240], "5", 0, 16) + lab([190, 240], "5", 0, 16)); }
  { /* 7: circonferenza divisa in 4 archi */
    const c = [140, 150], r = 100, tacca = a => seg(su(c, r - 9, a), su(c, r + 9, a));
    fig.c07 = svg(290, 290, "Circonferenza divisa in quattro archi lunghi 3, 4, 6 e x; sull'arco di 3 insiste un angolo al centro di 45 gradi",
      cerchio(c, r) + seg(c, su(c, r, 112.5)) + seg(c, su(c, r, 67.5)) + tacca(7.5) + tacca(-82.5) + angolo(c, su(c, r, 112.5), su(c, r, 67.5), 26, "#D7263D")
      + lab(c, "45°", 0, -42, 'fill="#D7263D" font-size="14"') + pt(c) + fuori(c, r, 90, "3") + fuori(c, r, 37.5, "4") + fuori(c, r, -37.5, "6") + fuori(c, r, 195, "x")); }
  { /* 10: la città medievale */
    const case_ = [[112, 70], [128, 72], [176, 68], [190, 74], [110, 130], [126, 136], [174, 128], [188, 138], [140, 60], [162, 150]].map(([x, y]) => `<rect x="${x}" y="${y}" width="11" height="9" fill="#C9935A" stroke="${INK}" stroke-width="1"/>`).join("");
    const alberi = [[30, 40], [60, 190], [260, 46], [276, 170], [40, 120], [250, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#7DBB6A" stroke="${INK}" stroke-width="1.2"/>`).join("");
    fig.c10 = svg(300, 244, "Pianta di una città medievale circolare con le mura e due strade che la attraversano", `<rect x="1" y="1" width="298" height="213" rx="10" fill="#E4EFD9" stroke="${INK}" stroke-width="1.5"/>`
      + alberi + `<circle cx="150" cy="105" r="80" fill="#F4EBDC" stroke="${INK}" stroke-width="7"/><circle cx="150" cy="105" r="80" fill="none" stroke="#B9A88C" stroke-width="3"/>`
      + `<path d="M8 120L292 92" stroke="#8A7A62" stroke-width="7"/><path d="M146 2L154 212" stroke="#8A7A62" stroke-width="7"/>` + case_
      + lab([150, 226], "Le mura sono lunghe 8 km", 0, 0, 'font-size="14"')); }
  { /* 11: quadrilatero inscritto */
    const c = [150, 150], r = 115, aA = 165, aB = 67, aC = -3, aD = -93, [A, B, C, D] = [aA, aB, aC, aD].map(a => su(c, r, a));
    const dentro = (P, k) => [P[0] + (c[0] - P[0]) * k, P[1] + (c[1] - P[1]) * k];
    fig.c11 = svg(300, 300, "Quadrilatero ABCD inscritto in una circonferenza; alfa in A è 80 gradi, beta in B è 96 gradi; gamma in C e delta in D sono da calcolare",
      cerchio(c, r) + seg(A, B) + seg(B, C) + seg(C, D) + seg(D, A) + angolo(A, B, D, 24) + angolo(B, A, C, 24) + angolo(C, B, D, 24) + angolo(D, C, A, 24)
      + [A, B, C, D].map(pt).join("") + pt(c) + fuori(c, r, aA, "A") + fuori(c, r, aB, "B") + fuori(c, r, aC, "C") + fuori(c, r, aD, "D")
      + lab(dentro(A, .42), "α = 80°", 0, 0, 'font-size="14"') + lab(dentro(B, .36), "β = 96°", 0, 0, 'font-size="14"') + lab(dentro(C, .3), "γ", 0, 0, 'font-size="16"') + lab(dentro(D, .3), "δ", 0, 0, 'font-size="16"')); }
  { /* 12: triangolo con il lato AC sul diametro */
    const c = [150, 150], r = 110, A = su(c, r, 160), C = su(c, r, -20), B = su(c, r, 100);
    fig.c12 = svg(300, 290, "Triangolo ABC inscritto; il lato AC è un diametro", cerchio(c, r) + seg(A, B) + seg(B, C) + seg(C, A) + [A, B, C, c].map(pt).join("")
      + fuori(c, r, 160, "A") + fuori(c, r, 100, "B") + fuori(c, r, -20, "C")); }
  { /* 14: angoli al centro e angolo alla circonferenza */
    const c = [150, 150], r = 115, aA = -125, aB = -105, aC = -65, aD = -45, aE = 100, [A, B, C, D, E] = [aA, aB, aC, aD, aE].map(a => su(c, r, a));
    fig.c14 = svg(300, 300, "Circonferenza di centro O con i raggi OA, OB, OC, OD e le corde EB ed EC", cerchio(c, r) + [A, B, C, D].map(P => seg(c, P)).join("") + seg(E, B) + seg(E, C)
      + [A, B, C, D, E, c].map(pt).join("") + fuori(c, r, aA, "A") + fuori(c, r, aB, "B") + fuori(c, r, aC, "C") + fuori(c, r, aD, "D") + fuori(c, r, aE, "E") + lab(c, "O", -16, -4)); }
  { /* 15: rettangolo con due cerchi */
    const P = [90, 92], Q = [190, 92];
    fig.c15 = svg(280, 180, "Rettangolo ABCD con dentro due cerchi uguali di centro P e Q e raggio 5 cm", `<rect x="40" y="42" width="200" height="100" fill="none" stroke="${INK}" stroke-width="2"/>`
      + cerchio(P, 50) + cerchio(Q, 50) + seg(P, [90, 42]) + pt(P) + pt(Q) + lab(P, "P", -12, 8) + lab(Q, "Q", -12, 8) + lab([90, 70], "5 cm", 22, 0, 'font-size="13"')
      + lab([40, 42], "A", -12, -10) + lab([240, 42], "B", 12, -10) + lab([240, 142], "C", 12, 10) + lab([40, 142], "D", -12, 10)); }
  { /* 16: costruzione con il compasso */
    const P = [60, 222], Q = [220, 222], R2 = su(P, 160, 60);
    fig.c16 = svg(290, 255, "Retta con i punti P e Q; arco di centro P passante per Q; arco con lo stesso raggio e centro Q che taglia il primo nel punto R",
      seg([20, 222], [275, 222], 'stroke-width="1.6"') + arco(P, 160, -8, 72) + arco(Q, 160, 108, 132) + [P, Q, R2].map(pt).join("")
      + lab(P, "P", 0, 18) + lab(Q, "Q", 14, 16) + lab(R2, "R", 0, -18)); }
  { /* 19: il cateto AB */
    const c = [150, 150], r = 110, A = su(c, r, 158), B = su(c, r, 76);
    fig.c19 = svg(300, 290, "Circonferenza di centro O con la corda AB", cerchio(c, r) + seg(A, B) + [A, B, c].map(pt).join("") + fuori(c, r, 158, "A") + fuori(c, r, 76, "B") + lab(c, "O", 12, -8)); }
  { /* 20: la pista a forma di otto */
    const k = 1.2, X = [150, 100], m = 50 * Math.SQRT1_2 * k, rr = 50 * k, cs = 70.71 * k;
    const T1 = [X[0] - m, X[1] - m], T2 = [X[0] - m, X[1] + m], T3 = [X[0] + m, X[1] - m], T4 = [X[0] + m, X[1] + m], f = p => p.map(v => v.toFixed(1)).join(" ");
    const tac = (p, s) => seg([p[0] - 6 * s, p[1] - 6], [p[0] + 6 * s, p[1] + 6], 'stroke-width="2.4"');
    const Cs = [X[0] - cs, X[1]];
    fig.c20 = svg(300, 200, "Pista a forma di otto: due archi di circonferenza di raggio 50 cm e due tratti dritti di 100 cm che si incrociano ad angolo retto",
      `<path d="M${f(T1)}A${rr} ${rr} 0 1 0 ${f(T2)}L${f(T3)}A${rr} ${rr} 0 1 1 ${f(T4)}Z" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`
      + tac(T1, -1) + tac(T2, 1) + tac(T3, 1) + tac(T4, -1) + seg(Cs, T1, 'stroke-dasharray="5 4" stroke-width="1.5"') + seg(Cs, T2, 'stroke-dasharray="5 4" stroke-width="1.5"')
      + pt(Cs) + pt([X[0] + cs, X[1]]) + `<path d="M${f([Cs[0] + 7, Cs[1] - 7])}L${f([Cs[0] + 14, Cs[1]])}L${f([Cs[0] + 7, Cs[1] + 7])}" fill="none" stroke="${INK}" stroke-width="1.5"/>`
      + lab([(Cs[0] + T1[0]) / 2, (Cs[1] + T1[1]) / 2], "50 cm", -16, -12, 'font-size="13"')); }
  { /* 21: il triangolo AOB */
    const c = [150, 150], r = 110, A = su(c, r, 180), C = su(c, r, 0), B = su(c, r, 70);
    fig.c21 = svg(300, 285, "Circonferenza di centro O con il diametro AC e il punto B sulla circonferenza; triangolo AOB", cerchio(c, r) + seg(A, C) + seg(A, B) + seg(c, B)
      + angolo(A, C, B, 30) + angolo(B, A, c, 30) + [A, B, C, c].map(pt).join("") + lab(A, "A", -14, 0) + lab(C, "C", 14, 0) + lab(c, "O", 0, 16) + fuori(c, r, 70, "B")); }
  { /* 22: l'uomo vitruviano, schema: piedi in basso, testa in cima al quadrato, centro O all'ombelico */
    const c = [150, 160], r = 120, D = su(c, r, 45), C = [150, 120], A = [50, 120], B = [250, 120], G = "#9AA5B4";
    const uomo = `<circle cx="150" cy="94" r="13" fill="none" stroke="${G}" stroke-width="3"/><path d="M150 107V200M150 200L120 280M150 200L180 280M150 120L${D[0]} ${D[1]}M150 120L${300 - D[0]} ${D[1]}" stroke="${G}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
    fig.c22 = svg(300, 300, "Schema del disegno di Leonardo: un uomo dentro un quadrato e un cerchio di centro O; A e B sono le mani con le braccia aperte, C è in mezzo tra le spalle, D è la mano alzata sul cerchio",
      `<rect x="50" y="80" width="200" height="200" fill="none" stroke="${INK}" stroke-width="2"/>` + cerchio(c, r) + uomo + seg(A, B, 'stroke-width="1.6"') + seg(C, D, 'stroke-width="1.6"')
      + [A, B, C, D, c].map(pt).join("") + lab(A, "A", 12, -14) + lab(B, "B", -12, -14) + lab(C, "C", -12, 14) + fuori(c, r, 45, "D", 14) + lab(c, "O", 13, 0)); }
  return fig;
})();

/* figure di geometria solida (sviluppi piani e viste) */
const SOL = (() => {
  const INK = "#1E2A44", F = 'font-family="Nunito, Arial, sans-serif"';
  const svg = (w, h, et, dentro, minimo) => `<svg viewBox="0 0 ${w} ${h}" width="${w}"${minimo ? ` style="min-width:${minimo}px"` : ""} role="img" aria-label="${et}"><rect width="${w}" height="${h}" fill="#FFFFFF"/>${dentro}</svg>`;
  const lab = (x, y, s, size = 18, extra = "") => `<text x="${x}" y="${y}" ${F} font-size="${size}" font-weight="800" fill="${INK}" text-anchor="middle" dominant-baseline="central" stroke="#FFFFFF" stroke-width="4" paint-order="stroke" ${extra}>${s}</text>`;
  const pol = (pts, fill = "none", extra = "") => `<polygon points="${pts.map(p => p.map(v => +v.toFixed(1)).join(",")).join(" ")}" fill="${fill}" stroke="${INK}" stroke-width="2" stroke-linejoin="round" ${extra}/>`;
  const seg = (a, b, extra = "") => `<line x1="${+a[0].toFixed(1)}" y1="${+a[1].toFixed(1)}" x2="${+b[0].toFixed(1)}" y2="${+b[1].toFixed(1)}" stroke="${INK}" stroke-width="2" stroke-linecap="round" ${extra}/>`;
  /* rettangoli in unità di griglia (x0, y0, x1, y1) disegnati con scala k a partire da (ox, oy) */
  const rett = (r, k, ox, oy, extra = "") => `<rect x="${ox + r[0] * k}" y="${oy + r[1] * k}" width="${(r[2] - r[0]) * k}" height="${(r[3] - r[1]) * k}" fill="#FFFFFF" stroke="${INK}" stroke-width="2" ${extra}/>`;
  const celle = l => l.map(([r, c]) => [c, r, c + 1, r + 1]);
  /* proiezione isometrica di un punto 3D */
  const iso = (o, k) => ([x, y, z]) => [o[0] + (x - y) * k * .866, o[1] + (x + y) * k * .5 - z * k];
  const fig = {};

  { /* 1: cubo con il segmento che passa per M, e i quattro sviluppi */
    const cubo = `${pol([[20, 60], [120, 60], [120, 160], [20, 160]])}${pol([[20, 60], [65, 28], [165, 28], [120, 60]])}${pol([[120, 60], [165, 28], [165, 128], [120, 160]])}`
      + seg([20, 160], [70, 60], 'stroke-width="2.6"') + seg([70, 60], [165, 28], 'stroke-width="2.6"') + `<circle cx="70" cy="60" r="3.5" fill="${INK}"/>` + lab(64, 46, "M", 15);
    const k = 36;
    const rete = (lista, linee, ox, oy, nome) => celle(lista).map(r => rett(r, k, ox, oy)).join("")
      + linee.map(([a, b]) => seg([ox + a[0] * k, oy + a[1] * k], [ox + b[0] * k, oy + b[1] * k], 'stroke-width="2.6"')).join("")
      + `<circle cx="${ox + 1.5 * k}" cy="${oy + k}" r="3.5" fill="${INK}"/>` + lab(ox + 1.5 * k - 12, oy + k - 13, "M", 13) + lab(ox - 16, oy + 6, nome, 20);
    const dritta = [[[1, 2], [1.5, 1]], [[1.5, 1], [2, 0]]], spezzata = [[[1, 2], [1.5, 1]], [[2.5, 1], [3, 0]]];
    fig.s01 = svg(520, 470, "Un cubo con un segmento che va da uno spigolo in basso della faccia davanti al punto medio M dello spigolo in alto, e poi al vertice opposto della faccia sopra; quattro sviluppi piani A, B, C e D",
      `<g transform="translate(180 0)">${cubo}</g>`
      + rete([[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [2, 1]], dritta, 40, 200, "A")
      + `<g>${rete([[0, 2], [1, 0], [1, 1], [1, 2], [1, 3], [2, 2]], spezzata, 300, 200, "B")}</g>`
      + rete([[0, 1], [0, 3], [1, 0], [1, 1], [1, 2], [1, 3]], dritta, 40, 360, "C")
      + rete([[0, 2], [1, 0], [1, 1], [1, 2], [1, 3], [2, 0]], spezzata, 300, 360, "D")); }

  { /* 3: tre disegni: sono sviluppi della piramide? */
    const tri = (a, b, c) => pol([a, b, c], "#E6EBF2");
    const q = (x, y, l) => pol([[x, y], [x + l, y], [x + l, y + l], [x, y + l]], "#E6EBF2");
    const h = 34.6, l = 40;
    const d1 = q(60, 60, l) + tri([60, 60], [100, 60], [80, 60 - h]) + tri([100, 60], [100, 100], [100 + h, 80]) + tri([60, 100], [100, 100], [80, 100 + h]) + tri([60, 60], [60, 100], [60 - h, 80]);
    const d2 = q(60, 60, l) + tri([60, 60], [100, 60], [80, 60 - h]) + tri([60, 60], [80, 60 - h], [40, 60 - h]) + tri([60, 100], [100, 100], [80, 100 + h]) + tri([60, 100], [80, 100 + h], [40, 100 + h]);
    const d3 = q(60, 50, l) + tri([60, 50], [100, 50], [80, 50 - h]) + tri([60, 90], [100, 90], [80, 90 + h]) + tri([60, 90], [80, 90 + h], [40, 90 + h]) + tri([100, 90], [80, 90 + h], [120, 90 + h]);
    const pannello = (x, dentro, n) => `<rect x="${x}" y="2" width="160" height="196" fill="none" stroke="${INK}" stroke-width="1.5"/><g transform="translate(${x} 10)">${dentro}</g>` + lab(x + 80, 182, "Disegno " + n, 16);
    const piramide = pol([[40, 92], [110, 76], [150, 96], [80, 114]], "#C9CED6") + pol([[80, 114], [150, 96], [97, 10]], "#AEB6C2") + pol([[40, 92], [80, 114], [97, 10]], "#D7DCE3");
    fig.s03 = svg(500, 330, "Una piramide a base quadrata con le facce laterali triangoli equilateri, e tre disegni da controllare: Disegno 1, Disegno 2 e Disegno 3",
      `<g transform="translate(170 200) scale(.85)">${piramide}</g>` + pannello(2, d1, 1) + pannello(170, d2, 2) + pannello(338, d3, 3)); }

  { /* 8: quale sviluppo forma un cubo */
    const k = 30, rete = (lista, ox, oy, nome) => celle(lista).map(r => rett(r, k, ox, oy)).join("") + `<circle cx="${ox - 26}" cy="${oy + 45}" r="14" fill="#FFFFFF" stroke="${INK}" stroke-width="1.6"/>` + lab(ox - 26, oy + 45, nome, 15);
    fig.s08 = svg(440, 290, "Quattro sviluppi piani fatti di sei quadrati: A, B, C e D",
      rete([[0, 1], [1, 0], [1, 1], [1, 2], [2, 0], [3, 0]], 60, 14, "A") + rete([[0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [3, 0]], 280, 14, "B")
      + rete([[0, 1], [1, 1], [2, 0], [2, 1], [2, 2], [3, 0]], 60, 150, "C") + rete([[0, 1], [1, 0], [1, 1], [1, 2], [2, 0], [2, 2]], 280, 150, "D")); }

  { /* 9: parallelepipedo a base quadrata e quattro sviluppi */
    const P = iso([95, 70], 34), A3 = (x, y, z) => P([x, y, z]);
    const box = pol([A3(0, 0, 3), A3(2, 0, 3), A3(2, 2, 3), A3(0, 2, 3)]) + pol([A3(2, 0, 3), A3(2, 2, 3), A3(2, 2, 0), A3(2, 0, 0)]) + pol([A3(0, 2, 3), A3(2, 2, 3), A3(2, 2, 0), A3(0, 2, 0)]);
    const k = 16, rete = (rs, ox, oy, nome) => rs.map(r => rett(r, k, ox, oy)).join("") + lab(ox - 14, oy + 8, nome, 17);
    fig.s09 = svg(560, 420, "Un parallelepipedo con le basi quadrate e l'altezza più lunga del lato di base, e quattro sviluppi a, b, c, d",
      `<rect x="2" y="2" width="190" height="230" fill="none" stroke="${INK}" stroke-width="2"/><g transform="translate(0 30)">${box}</g>`
      + rete([[5, 0, 7, 2], [5, 2, 7, 5], [0, 5, 2, 7], [2, 5, 5, 7], [5, 5, 7, 7], [7, 5, 10, 7], [7, 7, 10, 9]], 240, 16, "a)")
      + rete([[0, 0, 2, 2], [2, 0, 5, 2], [5, 0, 7, 2], [7, 0, 10, 2], [2, 2, 5, 4], [2, 4, 5, 6]], 240, 196, "b)")
      + rete([[2, 0, 4, 3], [2, 3, 4, 5], [4, 3, 7, 5], [7, 3, 9, 5], [0, 5, 2, 8], [2, 5, 4, 8]], 30, 270, "c)")
      + rete([[4, 0, 6, 3], [4, 3, 6, 5], [6, 3, 9, 5], [9, 3, 11, 5], [0, 5, 2, 8], [2, 5, 4, 8], [4, 5, 6, 8]], 360, 290, "d)"), 440); }

  { /* 11: sviluppi sulla quadrettatura */
    const k = 14, W = 30, H = 20;
    const griglia = Array.from({length:W + 1}, (_, i) => `<path d="M${10 + i * k} 10V${10 + H * k}" stroke="#9BD88F" stroke-width="1"/>`).join("") + Array.from({length:H + 1}, (_, i) => `<path d="M10 ${10 + i * k}H${10 + W * k}" stroke="#9BD88F" stroke-width="1"/>`).join("");
    const rete = (rs, nome, lx, ly) => rs.map(r => `<rect x="${10 + r[0] * k}" y="${10 + r[1] * k}" width="${(r[2] - r[0]) * k}" height="${(r[3] - r[1]) * k}" fill="none" stroke="#C2189B" stroke-width="2.2"/>`).join("") + lab(10 + lx * k, 10 + ly * k, nome, 15, 'fill="#C2189B"');
    fig.s11 = svg(440, 300, "Cinque disegni A, B, C, D, E sulla quadrettatura",
      griglia + rete([[2, 0, 5, 2], [0, 2, 2, 7], [2, 2, 5, 7], [5, 2, 7, 7], [2, 7, 5, 10], [2, 10, 5, 13]], "A", 3.5, 4.5)
      + rete([[13, 1, 15, 4], [10, 4, 13, 8], [13, 4, 15, 8], [7, 8, 10, 10], [10, 8, 13, 10], [10, 10, 13, 14]], "B", 11.5, 9)
      + rete([[0, 15, 4, 18], [4, 15, 6, 18], [6, 15, 8, 18], [8, 15, 12, 18], [0, 18, 4, 20], [8, 18, 12, 20]], "C", 5, 16.5)
      + rete([[17, 0, 21, 2], [21, 0, 24, 2], [21, 2, 24, 6], [21, 6, 24, 8], [21, 8, 24, 12], [24, 8, 26, 12]], "D", 22.5, 7)
      + rete([[27, 11, 29, 14], [17, 14, 21, 17], [21, 14, 23, 17], [23, 14, 27, 17], [27, 14, 29, 17], [23, 17, 27, 19]], "E", 25, 15.5)); }

  { /* 14: scatola con la piramide sopra, e sei disegni */
    const P = iso([150, 40], 40);
    const B = (x, y, z) => P([x, y, z]);
    const scatola = pol([B(0, 0, 1.2), B(3.2, 0, 1.2), B(3.2, 2, 1.2), B(0, 2, 1.2)]) + pol([B(3.2, 0, 1.2), B(3.2, 2, 1.2), B(3.2, 2, 0), B(3.2, 0, 0)]) + pol([B(0, 2, 1.2), B(3.2, 2, 1.2), B(3.2, 2, 0), B(0, 2, 0)]);
    const cx = 1.6, cy = 1, m = .6, apice = B(cx, cy, 3.1);
    const pir = pol([B(cx - m, cy + m, 1.2), B(cx + m, cy + m, 1.2), apice]) + pol([B(cx + m, cy - m, 1.2), B(cx + m, cy + m, 1.2), apice]) + seg(B(cx - m, cy - m, 1.2), apice, 'stroke-dasharray="4 4" stroke-width="1.2"');
    const cella = (i, dentro) => { const x = 10 + (i % 3) * 140, y = 250 + Math.floor(i / 3) * 140; return `<rect x="${x}" y="${y}" width="140" height="140" fill="none" stroke="${INK}" stroke-width="1.2"/>${dentro(x, y)}` + lab(x + 70, y + 126, "Figura " + (i + 1), 14); };
    const alto = sy => (x, y) => `<rect x="${x + 20}" y="${y + 20}" width="100" height="62" fill="none" stroke="${INK}" stroke-width="2"/><rect x="${x + 50}" y="${y + sy}" width="40" height="26" fill="none" stroke="${INK}" stroke-width="2"/><path d="M${x + 50} ${y + sy}l40 26M${x + 90} ${y + sy}l-40 26" stroke="${INK}" stroke-width="1.5"/>`;
    const fronte = (a, b) => (x, y) => `<rect x="${x + 20}" y="${y + 60}" width="100" height="48" fill="none" stroke="${INK}" stroke-width="2"/><path d="M${x + a} ${y + 60}L${x + (a + b) / 2} ${y + 12}L${x + b} ${y + 60}" fill="none" stroke="${INK}" stroke-width="2"/>`;
    fig.s14 = svg(440, 540, "Una scatola a forma di parallelepipedo con sopra, al centro, una piramide a base quadrata; sei disegni numerati da 1 a 6: tre viste dall'alto e tre viste di lato",
      `<g transform="translate(-10 40)">${scatola + pir}</g>` + [alto(56), alto(38), alto(20), fronte(70, 120), fronte(20, 120), fronte(45, 95)].map((f, i) => cella(i, f)).join("")); }

  { /* 15: le lettere HL e come appaiono */
    const H = (x, y, s, sx = 1, sy = 1) => `<g transform="translate(${x} ${y}) scale(${sx * s} ${sy * s})"><path d="M-18 -26h9v20h18v-20h9v52h-9v-24h-18v24h-9z" fill="${INK}"/></g>`;
    const L = (x, y, s, sx = 1, sy = 1) => `<g transform="translate(${x} ${y}) scale(${sx * s} ${sy * s})"><path d="M-14 -26h9v44h19v8h-28z" fill="${INK}"/></g>`;
    const coppia = (x, y, s, prima, seconda) => prima(x - 22 * s, y, s) + seconda(x + 20 * s, y, s);
    const imm = (x, a, b, n) => coppia(x, 190, .9, a, b) + lab(x, 240, "Immagine " + n, 15);
    fig.s15 = svg(480, 260, "La scritta HL sulla porta e quattro immagini: A HL, B LH, C L rovesciata e H, D L capovolta e H",
      coppia(240, 60, 1.4, H, L) + imm(60, H, L, "A") + imm(180, L, H, "B")
      + imm(300, (x, y, s) => L(x, y, s, -1, 1), H, "C") + imm(420, (x, y, s) => L(x, y, s, -1, -1), H, "D")); }

  { /* 16: linee di livello: le linee 1000..1500 tagliano AS in xs; i tratti tra due linee sono AB, BC, CD, DE */
    const cy = 125, S = [370, 125], xs = [40, 135, 185, 220, 295, 340], R = [590, 548, 512, 486, 448, 402], ry = [110, 92, 76, 60, 44, 26];
    const b = (t, p0, p1, p2, p3) => (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3 * p3;
    const curve = xs.map((L, i) => { const k = ry[i] * 1.3;
      return {d:`M${L} ${cy}C${L} ${cy - k} ${R[i]} ${cy - k} ${R[i]} ${cy}C${R[i]} ${cy + k} ${L} ${cy + k} ${L} ${cy}Z`,
        q:[b(.5, R[i], R[i], L, L), b(.5, cy, cy + k, cy + k, cy)]}; });
    fig.s16 = svg(620, 250, "Linee di livello di una montagna da 1000 a 1500 metri; il segmento AS va dal punto A a 1000 metri alla vetta S a 1600 metri e taglia le linee nei punti B, C, D, E",
      `<rect x="1" y="1" width="618" height="248" fill="#F7F9FC" stroke="${INK}" stroke-width="1.2"/>` + curve.map(c => `<path d="${c.d}" fill="none" stroke="${INK}" stroke-width="2"/>`).join("")
      + seg([xs[0], cy], S, 'stroke-width="1.8"') + xs.slice(1, 5).map(x => `<circle cx="${x}" cy="${cy}" r="3.2" fill="${INK}"/>`).join("") + `<circle cx="${S[0]}" cy="${cy}" r="4" fill="#D7263D"/>`
      + lab(xs[0] - 14, cy, "A", 16) + ["B", "C", "D", "E"].map((n, i) => lab(xs[i + 1] - 9, cy - 13, n, 15)).join("") + lab(S[0] + 2, cy - 15, "S", 16)
      + curve.map((c, i) => lab(c.q[0].toFixed(1), c.q[1].toFixed(1), 1000 + i * 100, 12, 'font-style="italic"')).join("")
      + seg([24, 232], [94, 232], 'stroke-width="2.4"') + lab(59, 219, "1 km", 13), 480); }

  { /* 17: l'armadio visto dal banco e la piantina */
    const schizzo = pol([[20, 50], [70, 34], [70, 150], [20, 134]]) + pol([[70, 34], [200, 56], [200, 128], [70, 150]]);
    const piantina = `<rect x="250" y="10" width="220" height="250" fill="none" stroke="#8A93A3" stroke-width="6"/><rect x="315" y="22" width="60" height="30" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>`
      + lab(345, 37, "armadio", 12) + [["A", 300, 90], ["B", 345, 90], ["C", 390, 90], ["D", 398, 32]].map(([n, x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="${INK}"/>` + lab(n === "D" ? x + 14 : x, n === "D" ? y : y + 16, n, 15)).join("")
      + `<path d="M470 210V240" stroke="#FFFFFF" stroke-width="8"/><path d="M466 210H440A30 30 0 0 0 466 240" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
    fig.s17 = svg(480, 300, "A sinistra lo schizzo dell'armadio come lo vede l'alunno: una faccia stretta a sinistra e una larga a destra. A destra la piantina dell'aula con l'armadio contro il muro in alto e i punti A, B, C davanti all'armadio e D accanto",
      schizzo + lab(110, 180, "Schizzo dell'alunno", 13) + piantina + lab(360, 282, "Piantina dell'aula", 13)); }
  return fig;
})();

/* figure dei solidi (volumi e superfici), in proiezione obliqua */
const VOL = (() => {
  const INK = "#1E2A44", F = 'font-family="Nunito, Arial, sans-serif"', G1 = "#E6EBF2", G2 = "#C9D1DC", G3 = "#AEB8C6";
  const svg = (w, h, et, dentro, minimo) => `<svg viewBox="0 0 ${w} ${h}" width="${w}"${minimo ? ` style="min-width:${minimo}px"` : ""} role="img" aria-label="${et}"><rect width="${w}" height="${h}" fill="#FFFFFF"/>${dentro}</svg>`;
  const lab = (x, y, s, size = 16, extra = "") => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" ${F} font-size="${size}" font-weight="800" fill="${INK}" text-anchor="middle" dominant-baseline="central" stroke="#FFFFFF" stroke-width="4" paint-order="stroke" ${extra}>${s}</text>`;
  const pol = (pts, fill = "none", extra = "") => `<polygon points="${pts.map(p => p.map(v => +v.toFixed(1)).join(",")).join(" ")}" fill="${fill}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" ${extra}/>`;
  const seg = (a, b, extra = "") => `<line x1="${+a[0].toFixed(1)}" y1="${+a[1].toFixed(1)}" x2="${+b[0].toFixed(1)}" y2="${+b[1].toFixed(1)}" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" ${extra}/>`;
  /* proiezione obliqua: x a destra, y in profondità (in alto a destra), z in alto */
  const ob = (ox, oy, k) => ([x, y, z]) => [ox + x * k + y * k * .5, oy - z * k - y * k * .4];
  const sposta = (p, dx, dy) => [p[0] + dx, p[1] + dy];
  /* un blocco di mattoncini w × d × h con tutte le linee dei cubetti */
  function blocco(o, w, d, h, extra = ""){
    let s = "";
    for(let x = 0; x < w; x++) for(let z = 0; z < h; z++) s += pol([o([x, 0, z]), o([x + 1, 0, z]), o([x + 1, 0, z + 1]), o([x, 0, z + 1])], G1, extra);
    for(let x = 0; x < w; x++) for(let y = 0; y < d; y++) s += pol([o([x, y, h]), o([x + 1, y, h]), o([x + 1, y + 1, h]), o([x, y + 1, h])], "#FFFFFF", extra);
    for(let y = 0; y < d; y++) for(let z = 0; z < h; z++) s += pol([o([w, y, z]), o([w, y + 1, z]), o([w, y + 1, z + 1]), o([w, y, z + 1])], G2, extra);
    return s;
  }
  const contorno = (o, w, d, h) => pol([o([0, 0, 0]), o([w, 0, 0]), o([w, 0, h]), o([0, 0, h])]) + pol([o([0, 0, h]), o([w, 0, h]), o([w, d, h]), o([0, d, h])]) + pol([o([w, 0, 0]), o([w, d, 0]), o([w, d, h]), o([w, 0, h])]);
  const fig = {};

  { /* 1: cubo di spigolo a con un cubetto di spigolo b tolto da uno spigolo in alto */
    const a = 4, b = 1.6, o = ob(40, 250, 40), c = a - b;
    fig.v01 = svg(300, 290, "Un cubo di spigolo a dal quale è stato tolto, in un angolo in alto, un cubetto di spigolo b",
      pol([o([c, b, c]), o([a, b, c]), o([a, b, a]), o([c, b, a])], G3) + pol([o([c, 0, c]), o([c, b, c]), o([c, b, a]), o([c, 0, a])], G2) + pol([o([c, 0, c]), o([a, 0, c]), o([a, b, c]), o([c, b, c])], "#FFFFFF")
      + pol([[0, 0], [a, 0], [a, c], [c, c], [c, a], [0, a]].map(([x, z]) => o([x, 0, z])), G1)
      + pol([[0, 0], [c, 0], [c, b], [a, b], [a, a], [0, a]].map(([x, y]) => o([x, y, a])), "#FFFFFF")
      + pol([[0, 0], [a, 0], [a, a], [b, a], [b, c], [0, c]].map(([y, z]) => o([a, y, z])), G2)
      + lab(...sposta(o([a / 2, 0, 0]), 0, 16), "a", 18, 'font-style="italic"') + lab(...sposta(o([0, 0, a / 2]), -14, 0), "a", 18, 'font-style="italic"') + lab(...sposta(o([a, a / 2, 0]), 16, 8), "a", 18, 'font-style="italic"')
      + lab(...sposta(o([c + b / 2, 0, c]), 0, 13), "b", 16, 'font-style="italic"') + lab(...sposta(o([c, 0, c + b / 2]), -12, 0), "b", 16, 'font-style="italic"')); }

  { /* 5: il rullo */
    fig.v05 = svg(320, 170, "Un rullo cilindrico di raggio 10 cm e lunghezza 120 cm con il manico",
      `<path d="M60 40H220M60 120H220" stroke="${INK}" stroke-width="2"/><ellipse cx="220" cy="80" rx="20" ry="40" fill="${G1}" stroke="${INK}" stroke-width="2"/><path d="M60 40A20 40 0 0 0 60 120" fill="none" stroke="${INK}" stroke-width="2"/>`
      + `<circle cx="220" cy="80" r="3" fill="${INK}"/>` + seg([220, 80], [300, 150], 'stroke-width="4"') + seg([220, 80], [220, 40], 'stroke-dasharray="4 3"') + lab(266, 54, "10 cm", 13) + lab(140, 24, "120 cm", 14)); }

  { /* 6: il cubo verniciato tagliato in 27 cubetti */
    const o = ob(40, 220, 50);
    fig.v06 = svg(290, 250, "Un cubo verniciato diviso dalle linee tratteggiate in 3 × 3 × 3 cubetti", blocco(o, 3, 3, 3, 'stroke-dasharray="5 4"') + contorno(o, 3, 3, 3)); }

  { /* 8: il cartoncino con gli angoli tagliati */
    const k = 18, x0 = 40, y0 = 20;
    const angoli = [[0, 0], [9, 0], [0, 9], [9, 9]].map(([x, y]) => `<rect x="${x0 + x * k}" y="${y0 + y * k}" width="${k}" height="${k}" fill="${G3}" stroke="${INK}" stroke-width="1.5"/>`).join("");
    fig.v08 = svg(300, 230, "Un quadrato di cartoncino di lato 10 cm con un quadratino di lato 1 cm tagliato in ogni angolo; le linee tratteggiate sono le pieghe",
      `<rect x="${x0}" y="${y0}" width="${10 * k}" height="${10 * k}" fill="${G1}" stroke="${INK}" stroke-width="2"/>` + angoli
      + `<rect x="${x0 + k}" y="${y0 + k}" width="${8 * k}" height="${8 * k}" fill="none" stroke="${INK}" stroke-width="1.4" stroke-dasharray="5 4"/>`
      + lab(x0 + 5 * k, y0 + 10 * k + 16, "10 cm", 14) + lab(x0 + 10 * k + 30, y0 + k / 2, "1 cm", 13)); }

  { /* 14: il solido di rotazione */
    fig.v14 = svg(220, 300, "Un solido formato da un cilindro con sotto un cono a punta in giù e, in alto, un incavo a forma di cono",
      `<path d="M40 50V180L110 280L180 180V50" fill="${G1}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><ellipse cx="110" cy="50" rx="70" ry="18" fill="${G2}" stroke="${INK}" stroke-width="2"/>`
      + `<path d="M40 50L110 150L180 50" fill="none" stroke="${INK}" stroke-width="1.6" stroke-dasharray="6 4"/><path d="M40 180A70 18 0 0 0 180 180" fill="none" stroke="${INK}" stroke-width="1.4" stroke-dasharray="6 4"/>`); }

  { /* 17: quattro blocchi di mattoncini */
    const nome = (x, y, n) => `<circle cx="${x}" cy="${y}" r="13" fill="#FFFFFF" stroke="${INK}" stroke-width="1.5"/>` + lab(x, y, n, 14);
    const b = (x, y, w, d, h, n) => blocco(ob(x, y, 26), w, d, h) + nome(x - 18, y - 104, n);
    fig.v17 = svg(560, 310, "Quattro blocchi di mattoncini uguali: A, B, C e D", b(50, 130, 2, 2, 2, "A") + b(330, 130, 3, 4, 1, "B") + b(50, 290, 6, 1, 2, "C") + b(330, 290, 3, 2, 2, "D"), 440); }

  { /* 19: il prisma triangolare e quattro figure da piegare */
    const k = 34, L = 3.4, h = .866, P = (ox, oy) => ([x, y]) => [ox + x * k, oy + y * k];
    const r = (f, x0, y0, x1, y1) => pol([f([x0, y0]), f([x1, y0]), f([x1, y1]), f([x0, y1])], "#FFFFFF");
    const tr = (f, a, b, c) => pol([f(a), f(b), f(c)], G1);
    const fA = P(110, 112), nA = [-.5, -h], nB = [.5, -h];
    const A = r(fA, 0, 0, L, 1) + tr(fA, [0, 0], [0, 1], [-h, .5]) + tr(fA, [L, 0], [L, 1], [L + h, .5])
      + pol([fA([0, 0]), fA([-h, .5]), fA([-h + nA[0] * L, .5 + nA[1] * L]), fA([nA[0] * L, nA[1] * L])], "#FFFFFF")
      + pol([fA([L, 0]), fA([L + h, .5]), fA([L + h + nB[0] * L, .5 + nB[1] * L]), fA([L + nB[0] * L, nB[1] * L])], "#FFFFFF");
    const fB = P(80, 180), B = [0, 1, 2].map(i => r(fB, 0, i, L, i + 1)).join("") + tr(fB, [L, 0], [L, 1], [L + h, .5]) + tr(fB, [L, 1], [L, 2], [L + h, 1.5]);
    const fC = P(330, 180), C = r(fC, 0, 0, L, 1) + r(fC, L, 0, 2 * L, 1) + r(fC, 0, 1, L, 2)
      + tr(fC, [0, 0], [0, 1], [-h, .5]) + tr(fC, [0, 1], [0, 2], [-h, 1.5]) + tr(fC, [2 * L, 0], [2 * L, 1], [2 * L + h, .5]);
    const fD = P(80, 310), D = [0, 1, 2].map(i => r(fD, 0, i, L, i + 1)).join("") + tr(fD, [L, 0], [L, 1], [L + h, .5]) + tr(fD, [0, 2], [0, 3], [-h, 2.5]);
    const o = ob(400, 120, 30), dash = 'stroke-dasharray="5 4" stroke-width="1.3"';
    const pr = pol([o([0, 0, 0]), o([1.4, 0, 0]), o([.7, 0, 1.2])], G1) + pol([o([1.4, 0, 0]), o([1.4, 3, 0]), o([.7, 3, 1.2]), o([.7, 0, 1.2])], G2)
      + seg(o([0, 0, 0]), o([0, 3, 0]), dash) + seg(o([0, 3, 0]), o([1.4, 3, 0]), dash) + seg(o([0, 3, 0]), o([.7, 3, 1.2]), dash);
    const nome = (x, y, n) => `<circle cx="${x}" cy="${y}" r="13" fill="#FFFFFF" stroke="${INK}" stroke-width="1.5"/>` + lab(x, y, n, 14);
    fig.v19 = svg(620, 430, "Un prisma a base triangolare e quattro figure A, B, C, D fatte di rettangoli e triangoli",
      pr + A + B + C + D + nome(24, 116, "A") + nome(24, 230, "B") + nome(270, 230, "C") + nome(24, 360, "D"), 470); }

  { /* 20: lo sviluppo della scatola con le misure */
    const k = 30, x0 = 30, y0 = 40, R = (x, y, w, h) => `<rect x="${x0 + x * k}" y="${y0 + y * k}" width="${w * k}" height="${h * k}" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>`;
    fig.v20 = svg(500, 290, "Lo sviluppo di una scatola: al centro un rettangolo di 5 cm per 3 cm, sopra e sotto due rettangoli alti 2 cm, ai lati due rettangoli larghi 2 cm e, a destra, un altro rettangolo di 5 cm per 3 cm",
      R(2, 0, 5, 2) + R(0, 2, 2, 3) + R(2, 2, 5, 3) + R(7, 2, 2, 3) + R(9, 2, 5, 3) + R(2, 5, 5, 2)
      + lab(x0 + 4.5 * k, y0 - 14, "5 cm", 14) + lab(x0 + k, y0 + 2 * k - 14, "2 cm", 14) + lab(x0 + 7 * k + 28, y0 + k, "2 cm", 14) + lab(x0 + 14 * k + 28, y0 + 3.5 * k, "3 cm", 14)
      + lab(x0 + 11.5 * k, y0 + 5 * k + 16, "5 cm", 14) + lab(x0 + 7 * k + 28, y0 + 6 * k, "2 cm", 14), 380); }

  { /* 21: la siringa */
    fig.v21 = svg(420, 170, "Una siringa: la colonna di liquido è lunga h e la sua sezione circolare ha area A",
      `<rect x="70" y="60" width="260" height="50" rx="4" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/><rect x="140" y="62" width="188" height="46" fill="${G2}"/>`
      + `<ellipse cx="140" cy="85" rx="10" ry="23" fill="${G1}" stroke="${INK}" stroke-width="1.6"/><path d="M330 78H370V92H330" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>`
      + `<path d="M130 85H20M20 60V110" stroke="${INK}" stroke-width="4"/><path d="M60 50V120" stroke="${INK}" stroke-width="4"/>`
      + `<path d="M142 122V130H328V122" fill="none" stroke="${INK}" stroke-width="1.6"/>` + lab(235, 146, "h", 17, 'font-style="italic"') + seg([126, 40], [138, 66], 'stroke-width="1.4"') + lab(120, 28, "A", 17, 'font-style="italic"')); }

  { /* 22: i quattro contenitori */
    const dash = 'stroke-dasharray="4 3" stroke-width="1.2"';
    const scatola = (x, y, w, d, h, k, nome, lw, ld) => { const o = ob(x, y, k);
      return contorno(o, w, d, h) + seg(o([0, 0, 0]), o([0, d, 0]), dash) + seg(o([0, d, 0]), o([w, d, 0]), dash) + seg(o([0, d, 0]), o([0, d, h]), dash)
        + lab(...sposta(o([w / 2, 0, 0]), 0, 14), lw, 13) + lab(...sposta(o([0, 0, h / 2]), -28, 0), "20 cm", 13) + lab(...sposta(o([w, d / 2, 0]), 30, 4), ld, 13) + lab(x - 30, o([0, 0, h])[1] - 14, nome, 16); };
    const k = 5.5;
    const cil = (x, y) => `<path d="M${x} ${y}V${y + 110}M${x + 110} ${y}V${y + 110}" stroke="${INK}" stroke-width="1.8"/><ellipse cx="${x + 55}" cy="${y}" rx="55" ry="14" fill="none" stroke="${INK}" stroke-width="1.8"/><path d="M${x} ${y + 110}A55 14 0 0 0 ${x + 110} ${y + 110}" fill="none" stroke="${INK}" stroke-width="1.8"/><path d="M${x} ${y + 110}A55 14 0 0 1 ${x + 110} ${y + 110}" fill="none" stroke="${INK}" ${dash}/>`
      + seg([x + 55, y + 110], [x + 110, y + 110], 'stroke-width="2.4"') + `<circle cx="${x + 55}" cy="${y + 110}" r="3" fill="${INK}"/>` + lab(x + 140, y + 110, "10 cm", 13) + lab(x - 28, y + 55, "20 cm", 13) + lab(x - 30, y - 14, "D", 16);
    fig.v22 = svg(520, 420, "Quattro contenitori alti 20 cm: A parallelepipedo con base 20 cm per 10 cm; B parallelepipedo con base 15 cm per 15 cm; C cubo di 20 cm; D cilindro con raggio di base 10 cm",
      scatola(70, 160, 20, 10, 20, k, "A", "20 cm", "10 cm") + scatola(330, 160, 15, 15, 20, k, "B", "15 cm", "15 cm") + scatola(70, 390, 20, 20, 20, k, "C", "20 cm", "20 cm") + cil(330, 262), 440); }

  { /* 24: il cuneo */
    const o = ob(50, 240, 18), a = 5, b = 12, d = 10;
    fig.v24 = svg(400, 280, "Un cuneo di legno: un prisma con base a triangolo rettangolo di cateti a e b = 12 cm e ipotenusa c = 13 cm, profondo d = 10 cm",
      pol([o([0, 0, 0]), o([b, 0, a]), o([b, d, a]), o([0, d, 0])], G1) + pol([o([0, 0, 0]), o([b, 0, 0]), o([b, 0, a])], G2) + pol([o([b, 0, 0]), o([b, d, 0]), o([b, d, a]), o([b, 0, a])], G3)
      + lab(...sposta(o([b / 2, 0, 0]), 0, 15), "b = 12 cm", 14) + lab(...sposta(o([b, 0, a / 2]), -14, 4), "a", 16, 'font-style="italic"') + seg([128, 160], o([b / 2, 0, a / 2]), 'stroke-width="1.2"') + lab(100, 150, "c = 13 cm", 14)
      + lab(276, 88, "d = 10 cm", 14)); }

  { /* 25: tre cubi in fila */
    fig.v25 = svg(300, 140, "Tre cubi uguali di spigolo a incollati in fila", blocco(ob(40, 120, 60), 3, 1, 1) + lab(26, 90, "a", 17, 'font-style="italic"')); }
  return fig;
})();

/* figure di equazioni e relazioni */
const REL = (() => {
  const INK = "#1E2A44", F = 'font-family="Nunito, Arial, sans-serif"', G1 = "#E6EBF2";
  const svg = (w, h, et, dentro, minimo) => `<svg viewBox="0 0 ${w} ${h}" width="${w}"${minimo ? ` style="min-width:${minimo}px"` : ""} role="img" aria-label="${et}"><rect width="${w}" height="${h}" fill="#FFFFFF"/>${dentro}</svg>`;
  const lab = (x, y, s, size = 16, extra = "") => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" ${F} font-size="${size}" font-weight="800" fill="${INK}" text-anchor="middle" dominant-baseline="central" stroke="#FFFFFF" stroke-width="4" paint-order="stroke" ${extra}>${s}</text>`;
  const pol = (pts, fill = "none", extra = "") => `<polygon points="${pts.map(p => p.map(v => +v.toFixed(1)).join(",")).join(" ")}" fill="${fill}" stroke="${INK}" stroke-width="2" stroke-linejoin="round" ${extra}/>`;
  const seg = (a, b, extra = "") => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${INK}" stroke-width="2" stroke-linecap="round" ${extra}/>`;
  const fig = {};

  /* 5: triangolo isoscele con lato obliquo a e base 3 */
  fig.r05 = svg(220, 230, "Triangolo isoscele con i due lati obliqui lunghi a e la base lunga 3",
    pol([[40, 190], [180, 190], [110, 20]], G1) + lab(62, 100, "a", 18, 'font-style="italic"') + lab(158, 100, "a", 18, 'font-style="italic"') + lab(110, 212, "3", 18));

  /* 30: tabella x / y */
  { const xs = [1, 2, 3, 4, 5], ys = [1, 3, 5, 7, 9], W = 52, H = 36;
    const cella = (x, y, s, fondo, it) => `<rect x="${x}" y="${y}" width="${W}" height="${H}" fill="${fondo}" stroke="${INK}" stroke-width="1.5"/>` + lab(x + W / 2, y + H / 2, s, 17, it ? 'font-style="italic"' : 'font-weight="700"');
    fig.r30 = svg(316, 76, "Tabella: per x uguale a 1, 2, 3, 4, 5 la y vale 1, 3, 5, 7, 9",
      cella(2, 2, "x", G1, true) + cella(2, 38, "y", G1, true) + xs.map((v, i) => cella(54 + i * W, 2, v, "#FFFFFF")).join("") + ys.map((v, i) => cella(54 + i * W, 38, v, "#FFFFFF")).join("")); }

  /* 31: la cornice a forma di ottagono */
  fig.r31 = svg(340, 236, "Una cornice a forma di ottagono: i lati in alto e in basso sono lunghi 3y, gli altri sei lati sono lunghi y",
    pol([[100, 32], [240, 32], [280, 72], [280, 152], [240, 192], [100, 192], [60, 152], [60, 72]], G1)
    + lab(170, 214, "3y", 17, 'font-style="italic"') + lab(170, 16, "3y", 17, 'font-style="italic"') + lab(298, 112, "y", 17, 'font-style="italic"') + lab(274, 184, "y", 17, 'font-style="italic"'));

  /* 32: lo schema x + 3 + x = 53 */
  { const a = 40, b = 160, c = 196, d = 316;
    fig.r32 = svg(360, 130, "Schema: un segmento lungo 53 è diviso in tre parti: x, 3 e x",
      `<path d="M${a} 54V46Q${a} 40 ${a + 8} 40H${(a + d) / 2 - 8}Q${(a + d) / 2} 40 ${(a + d) / 2} 30Q${(a + d) / 2} 40 ${(a + d) / 2 + 8} 40H${d - 8}Q${d} 40 ${d} 46V54" fill="none" stroke="${INK}" stroke-width="2"/>`
      + seg([a, 74], [d, 74], 'stroke-width="2.6"') + [a, b, c, d].map(x => seg([x, 64], [x, 84])).join("")
      + lab((a + d) / 2, 16, "53", 17) + lab((a + b) / 2, 100, "x", 18, 'font-style="italic"') + lab((b + c) / 2, 100, "3", 18) + lab((c + d) / 2, 100, "x", 18, 'font-style="italic"')); }

  /* 33: il grafico dei km e delle kcal (fino all'ottavo km) */
  { const X = v => 60 + v * 40, Y = v => 300 - v * 0.55;
    const punti = [60, 120, 180, 210, 240, 270, 300, 330];
    let g = "";
    for(let v = 1; v <= 10; v++) g += `<path d="M${X(v)} ${Y(480)}V${Y(0)}" stroke="#C9D1DC" stroke-width="1" stroke-dasharray="4 4"/>`;
    for(let v = 30; v <= 480; v += 30) g += `<path d="M${X(0)} ${Y(v)}H${X(10.3)}" stroke="#C9D1DC" stroke-width="1" stroke-dasharray="4 4"/>`;
    const assi = `<path d="M${X(0)} ${Y(0)}H${X(10.6)}M${X(0)} ${Y(0)}V${Y(500)}" stroke="${INK}" stroke-width="2"/>`;
    const tacX = Array.from({length:11}, (_, v) => lab(X(v), Y(0) + 14, v, 13)).join(""), tacY = Array.from({length:8}, (_, i) => lab(X(0) - 22, Y((i + 1) * 60), (i + 1) * 60, 12)).join("");
    const croci = punti.map((k, i) => `<path d="M${X(i + 1) - 5} ${Y(k) - 5}l10 10M${X(i + 1) + 5} ${Y(k) - 5}l-10 10" stroke="${INK}" stroke-width="2.4"/>`).join("");
    fig.r33 = svg(520, 340, "Grafico: sull'asse orizzontale i chilometri da 0 a 10, su quello verticale le kcal. Le crocette dei primi 8 km sono a 60, 120, 180, 210, 240, 270, 300, 330 kcal",
      g + assi + tacX + tacY + croci + lab(X(10.6), Y(0) - 16, "km", 13) + lab(X(0) + 26, Y(500), "kcal", 13), 420); }

  /* 34: le mollette di Luisa e di Giovanna */
  { const telo = (x, w) => `<rect x="${x}" y="40" width="${w}" height="120" fill="${G1}" stroke="${INK}" stroke-width="1.6"/><path d="M${x + 8} 40V160M${x + w - 8} 40V160" stroke="#9AA5B4" stroke-width="2"/>`;
    const molletta = x => `<rect x="${x - 4}" y="24" width="8" height="26" rx="2" fill="#C9935A" stroke="${INK}" stroke-width="1.4"/>`;
    const filo = (x0, x1) => `<path d="M${x0} 34H${x1}" stroke="${INK}" stroke-width="2"/>`;
    fig.r34 = svg(520, 200, "Luisa stende due teli usando due mollette per ogni telo: 4 mollette. Giovanna stende due teli accostati, con una molletta in comune nel mezzo: 3 mollette",
      filo(10, 250) + telo(30, 90) + telo(140, 90) + [36, 114, 146, 224].map(molletta).join("") + lab(130, 184, "Luisa", 15)
      + filo(270, 510) + telo(290, 100) + telo(390, 100) + [296, 390, 484].map(molletta).join("") + lab(390, 184, "Giovanna", 15), 420); }
  return fig;
})();

/* figure di statistica e probabilità */
const DATI = (() => {
  const INK = "#1E2A44", F = 'font-family="Nunito, Arial, sans-serif"', G1 = "#E6EBF2", G2 = "#C9D1DC", BLU = "#2F6FDE";
  const svg = (w, h, et, dentro, minimo) => `<svg viewBox="0 0 ${w} ${h}" width="${w}"${minimo ? ` style="min-width:${minimo}px"` : ""} role="img" aria-label="${et}"><rect width="${w}" height="${h}" fill="#FFFFFF"/>${dentro}</svg>`;
  /* gli attributi in "extra" sostituiscono quelli di base (allineamento, colore, spessore) */
  const lab = (x, y, s, size = 14, extra = "") => { const base = {"font-weight":"700", fill:INK, "text-anchor":"middle"};
    for(const m of extra.matchAll(/([\w-]+)="([^"]*)"/g)) base[m[1]] = m[2];
    return `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" ${F} font-size="${size}" dominant-baseline="central" ${Object.entries(base).map(([k, v]) => `${k}="${v}"`).join(" ")}>${s}</text>`; };
  /* tabella: colonne di larghezza data, prima riga d'intestazione (può andare su due righe con \n) */
  function tabella(righe, larg, et, {H = 28, HI = 30, fondi = {}, sx = []} = {}){
    const W = larg.reduce((a, b) => a + b, 0), xs = larg.map((_, i) => larg.slice(0, i).reduce((a, b) => a + b, 0)) .map(x => x + 1);
    let y = 1, s = "";
    righe.forEach((r, ri) => {
      const h = ri === 0 ? HI : H;
      r.forEach((c, ci) => {
        const fondo = fondi[ri + "," + ci] || (ri === 0 ? G1 : "#FFFFFF"), parti = String(c).split("\n");
        const a = sx.includes(ci) && ri > 0, x = a ? xs[ci] + 8 : xs[ci] + larg[ci] / 2;
        s += `<rect x="${xs[ci]}" y="${y}" width="${larg[ci]}" height="${h}" fill="${fondo}" stroke="${INK}" stroke-width="1.2"/>`
          + parti.map((p, k) => lab(x, y + h / 2 + (k - (parti.length - 1) / 2) * 17, p, 13, (a ? 'text-anchor="start" ' : "") + (ri === 0 ? 'font-weight="800"' : 'font-weight="600"'))).join("");
      });
      y += h;
    });
    return svg(W + 2, y + 1, et, s);
  }
  const fig = {};

  /* statistica 1: la partita di pallacanestro */
  fig.d01 = tabella([["N°", "Giocatore", "Minuti\ngiocati", "Tiri\nda 2", "Tiri\nda 3", "Tiri\nliberi", "PUNTI"],
    [7, "Bushati Franko", 25, 0, 0, 2, 2], [18, "Busma Deividas", 23, 4, 0, 1, 9], [10, "Farioli Massimo", 20, 2, 0, 0, 4], [13, "Gergati Lorenzo", 36, 2, 1, 7, 14],
    [14, "Ghersetti Mario Jose", 37, 3, 1, 1, 10], [9, "Goldwire Leemire", 30, 9, 1, 8, 29], [11, "Scanzi Andrea", 9, 0, 1, 2, 5], [5, "Stojkov Stevan", 15, 0, 1, 0, 3],
    [15, "Thompson Ryan", 30, 6, 0, 6, 18], ["", "Totale", "", 26, 5, 27, 94]], [36, 170, 62, 48, 48, 52, 60],
    "Tabella dei punti della squadra di Brescia: Bushati 2, Busma 9, Farioli 4, Gergati 14, Ghersetti 10, Goldwire 29, Scanzi 5, Stojkov 3, Thompson 18; totale 94",
    {HI: 44, sx: [1], fondi: Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(c => ["10," + c, G1]))});

  fig.d03 = tabella([["Numero gelati", "Numero persone"], [0, 9], [1, 53], [2, 21], [3, 15], [4, 0], [5, 2]], [130, 130], "Gelati mangiati a Ferragosto: 0 gelati 9 persone, 1 gelato 53, 2 gelati 21, 3 gelati 15, 4 gelati 0, 5 gelati 2");
  fig.d05 = tabella([["lettera", "frequenza relativa", "riga"], ["m", "10%", "a"], ["a", "15%", "b"], ["i", "7,5%", "c"], ["s", "4%", "d"]], [80, 150, 50],
    "Frequenze relative: m 10% (riga a), a 15% (riga b), i 7,5% (riga c), s 4% (riga d)", {fondi: {"0,0": "#FFF1B8", "0,1": "#FFF1B8"}});
  fig.d09 = tabella([["Punteggio test", "Conteggio", "Frequenza"], [4, "|", 1], [5, "|||", 3], [6, "|||||  |", 6], [7, "||", 2], [8, "||||", 4], [9, "|||", 3], [10, "|", 1]], [120, 110, 100],
    "Punteggi del test: 4 una volta, 5 tre volte, 6 sei volte, 7 due volte, 8 quattro volte, 9 tre volte, 10 una volta");

  /* statistica 11: tabella e grafico di matematica e storia */
  const alunni = [["Aldo", 1, 2], ["Lisa", 4, 4], ["Anna", 5, 4], ["Gianni", 2, 2], ["Carlo", 4, 2], ["Giorgia", 3, 3], ["Biagio", 2, 1], ["Claudia", 1, 1], ["Ivan", 5, 3], ["Giacomo", 3, 2]];
  fig.d11t = tabella([["Alunno", "Punteggio per\nla matematica", "Punteggio per\nla storia"], ...alunni, ["Totali", 30, 24]], [100, 120, 120],
    "Punteggi di dieci alunni per la matematica e per la storia, da 1 (non mi piace affatto) a 5 (mi piace molto)", {HI: 44, sx: [0], fondi: {"11,0": G1, "11,1": G1, "11,2": G1}});
  { const X = v => 80 + v * 58, Y = v => 320 - v * 56;
    let g = "";
    for(let v = 0; v <= 5; v++) g += `<path d="M${X(v)} ${Y(0)}V${Y(5)}M${X(0)} ${Y(v)}H${X(5)}" stroke="#C9D1DC" stroke-width="1.2"/>` + lab(X(v), Y(0) + 16, v, 13) + (v ? lab(X(0) - 16, Y(v), v, 13) : "");
    /* posizione del nome di ogni alunno, lontano dal punto e dagli altri nomi */
    const pos = {Aldo:[0, -14], Lisa:[0, -14], Anna:[30, 0], Gianni:[0, -14], Carlo:[24, 14], Giorgia:[0, -14], Biagio:[22, 15], Claudia:[-30, -12], Ivan:[24, 0], Giacomo:[34, -14]};
    const punti = alunni.map(([n, m, s]) => `<circle cx="${X(m)}" cy="${Y(s)}" r="5" fill="${INK}"/>` + lab(X(m) + pos[n][0], Y(s) + pos[n][1], n, 12, 'stroke="#FFFFFF" stroke-width="4" paint-order="stroke"')).join("");
    fig.d11g = svg(420, 380, "Grafico dei punteggi: ogni alunno è un punto con il punteggio di matematica in orizzontale e quello di storia in verticale",
      g + `<path d="M${X(0)} ${Y(0)}H${X(5.3)}M${X(0)} ${Y(0)}V${Y(5.3)}" stroke="${INK}" stroke-width="2"/>` + punti
      + lab((X(0) + X(5)) / 2, 362, "Punteggio per la matematica", 13) + lab(24, (Y(0) + Y(5)) / 2, "Punteggio per la storia", 13, `transform="rotate(-90 24 ${(Y(0) + Y(5)) / 2})"`), 340); }

  /* statistica 13: la velocità di Luca */
  { const X = t => 50 + t * 16, Y = v => 250 - v * 7;
    let g = "";
    for(let t = 0; t <= 27; t += 3) g += `<path d="M${X(t)} ${Y(0)}V${Y(30)}" stroke="#D5DBE4" stroke-width="1"/>` + lab(X(t), Y(0) + 14, t === 0 ? "A" : t === 27 ? "B" : t, 12);
    for(let v = 0; v <= 30; v += 3) g += `<path d="M${X(0)} ${Y(v)}H${X(28)}" stroke="#D5DBE4" stroke-width="1"/>` + lab(X(0) - 16, Y(v), v, 11);
    const pts = [];
    for(let t = 0; t <= 27; t += .25){ const v = t <= 3.5 ? 9 * Math.sin(Math.min(t / 3.5, 1) * Math.PI / 2) : t <= 18 ? 9 : 9 + 21 * ((t - 18) / 9) ** 2.2; pts.push(`${X(t).toFixed(1)},${Y(v).toFixed(1)}`); }
    fig.d13 = svg(590, 290, "Grafico della velocità di Luca: parte da 0, sale fino a 9 km/h verso i 3 secondi, resta a 9 km/h fino a 18 secondi, poi sale fino a 30 km/h all'istante B",
      g + `<path d="M${X(0)} ${Y(0)}H${X(28.5)}M${X(0)} ${Y(0)}V${Y(31.5)}" stroke="${INK}" stroke-width="2"/><polyline points="${pts.join(" ")}" fill="none" stroke="${BLU}" stroke-width="3" stroke-dasharray="2 3"/>`
      + `<path d="M${X(27)} ${Y(0)}V${Y(30)}" stroke="${INK}" stroke-width="1.6" stroke-dasharray="5 4"/>` + lab(X(0) + 50, Y(31.5), "velocità (km/h)", 12) + lab(X(28.5) + 4, Y(0) + 14, "tempo (s)", 12, 'text-anchor="start"'), 420); }

  /* statistica 14: i gol del San Lorenzo */
  { const gol = [2, 1, 3, 3, 1, null, 3, 5, 2, 2], X = i => 90 + i * 40, Y = v => 270 - v * 38;
    let g = "";
    for(let v = 0; v <= 6; v++) g += `<path d="M60 ${Y(v)}H500" stroke="#D5DBE4" stroke-width="1"/>` + lab(46, Y(v), v, 12);
    const aste = gol.map((v, i) => v === null ? "" : `<path d="M${X(i)} ${Y(2.5)}V${Y(v)}" stroke="${INK}" stroke-width="1.6" stroke-dasharray="4 3"/><circle cx="${X(i)}" cy="${Y(v)}" r="5" fill="${INK}"/>`).join("");
    fig.d14 = svg(520, 310, "Gol a partita del San Lorenzo: p1 2, p2 1, p3 3, p4 3, p5 1, p6 da trovare, p7 3, p8 5, p9 2, p10 2; la linea della media è a 2,5 gol",
      g + `<path d="M60 ${Y(0)}H500M60 ${Y(0)}V${Y(6.4)}" stroke="${INK}" stroke-width="2"/><path d="M70 ${Y(2.5)}H470" stroke="#D7263D" stroke-width="2.4"/>`
      + aste + gol.map((_, i) => lab(X(i), Y(0) + 16, "p" + (i + 1), 12, i === 5 ? 'font-weight="900" fill="#D7263D"' : "")).join("") + lab(486, Y(2.5) - 14, "media 2,5", 12, 'text-anchor="end" fill="#D7263D"')
      + lab(X(5), Y(4.3), "?", 22, 'fill="#D7263D"') + lab(86, Y(6.4) + 2, "gol a partita", 12, 'text-anchor="start"'), 420); }

  /* probabilità: cioccolatini */
  { const v = [["caffè", 14], ["latte", 12], ["liquore", 8], ["nocciola", 6]], Y = n => 230 - n * 13;
    let g = "";
    for(let n = 0; n <= 16; n += 2) g += `<path d="M60 ${Y(n)}H400" stroke="#D5DBE4" stroke-width="1"/>` + lab(44, Y(n), n, 12);
    fig.p04 = svg(420, 270, "Grafico dei cioccolatini nella scatola: caffè 14, latte 12, liquore 8, nocciola 6",
      g + v.map(([nome, n], i) => `<rect x="${80 + i * 80}" y="${Y(n)}" width="50" height="${n * 13}" fill="#9CA4F2" stroke="${INK}" stroke-width="1.4"/>` + lab(105 + i * 80, 248, nome, 13)).join("")
      + `<path d="M60 ${Y(0)}H400M60 ${Y(0)}V${Y(16.5)}" stroke="${INK}" stroke-width="2"/>`); }

  fig.p07 = tabella([["Numero di persone", "Numero di film visti"], [10, 0], [8, 1], [5, 2], [2, 3], [1, "più di 3"]], [150, 170], "Film visti: 10 persone 0 film, 8 persone 1 film, 5 persone 2 film, 2 persone 3 film, 1 persona più di 3");
  fig.p08 = tabella([["", "Minori di 18 anni", "Maggiori di 18 anni"], ["Maschi", 20, 15], ["Femmine", 18, 22]], [100, 150, 160], "Iscritti al club: maschi 20 minori e 15 maggiori di 18 anni; femmine 18 minori e 22 maggiori", {fondi: {"1,0": G1, "2,0": G1}});
  fig.p09 = tabella([["Numero uscito", "Frequenza"], [1, 11], [2, 10], [3, 11], [4, 16], [5, 9], [6, 13]], [130, 110], "Dado lanciato 70 volte: 1 è uscito 11 volte, 2 dieci, 3 undici, 4 sedici, 5 nove, 6 tredici");

  /* probabilità: calendario di giugno 2010 */
  { const giorni = ["Lu", "Ma", "Me", "Gi", "Ve", "Sa", "Do"], festivi = [2, 6, 13, 20, 27], W = 44, H = 34;
    let s = giorni.map((g, i) => lab(40 + i * W + W / 2, 16, g, 13, 'font-weight="800"')).join("");
    for(let d = 1; d <= 30; d++){ const c = (d + 0) % 7, r = Math.floor(d / 7), x = 40 + c * W, y = 32 + r * H, f = festivi.includes(d);
      s += (f ? `<rect x="${x + 3}" y="${y + 3}" width="${W - 6}" height="${H - 6}" rx="5" fill="${d === 2 ? "#AEB8C6" : "#5A6680"}"/>` : "") + lab(x + W / 2, y + H / 2, d, 14, f ? 'fill="#FFFFFF" font-weight="800"' : ""); }
    fig.p10 = svg(360, 210, "Calendario di giugno 2010 con 30 giorni; i giorni festivi evidenziati sono il 2 e le domeniche 6, 13, 20 e 27", s + lab(20, 110, "Giugno", 13, 'transform="rotate(-90 20 110)" font-weight="800"')); }

  /* probabilità: tempo libero (torta) */
  { const parti = [["sport", 40, "#1E2A44"], ["musica", 25, "#E6EBF2"], ["altro", 5, "#8A93A3"], ["lettura", 10, "#5A6680"], ["televisione", 20, "#AEB8C6"]], c = [180, 140], r = 100;
    let a0 = -90, s = "";
    parti.forEach(([n, p, col]) => { const a1 = a0 + p * 3.6, rad = a => a * Math.PI / 180, P = a => [c[0] + r * Math.cos(rad(a)), c[1] + r * Math.sin(rad(a))];
      const [x0, y0] = P(a0), [x1, y1] = P(a1), m = P((a0 + a1) / 2), e = [c[0] + (r + 34) * Math.cos(rad((a0 + a1) / 2)), c[1] + (r + 30) * Math.sin(rad((a0 + a1) / 2))];
      s += `<path d="M${c[0]} ${c[1]}L${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${p > 50 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}Z" fill="${col}" stroke="${INK}" stroke-width="1.5"/>`
        + lab(e[0], e[1] - 9, p + "%", 13, 'font-weight="800"') + lab(e[0], e[1] + 9, n, 12);
      a0 = a1; });
    fig.p13 = svg(380, 290, "Grafico a torta del tempo libero: sport 40%, musica 25%, televisione 20%, lettura 10%, altro 5%", s); }

  /* probabilità: la ruota di 24 settori */
  { const c = [150, 140], r = 110; let s = `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="#FFFFFF" stroke="${INK}" stroke-width="2.4"/>`;
    for(let i = 0; i < 24; i++){ const a = i * 15 * Math.PI / 180; s += `<path d="M${c[0]} ${c[1]}L${(c[0] + r * Math.cos(a)).toFixed(1)} ${(c[1] + r * Math.sin(a)).toFixed(1)}" stroke="${INK}" stroke-width="1"/>`; }
    const p = a => [(c[0] + 80 * Math.cos(a * Math.PI / 180)).toFixed(1), (c[1] + 80 * Math.sin(a * Math.PI / 180)).toFixed(1)];
    s += `<path d="M${c[0]} ${c[1]}L${p(-58).join(" ")}" stroke="${INK}" stroke-width="5"/><path d="M${p(-58).join(" ")}l-2 16 14 -10z" fill="${INK}"/><circle cx="${c[0]}" cy="${c[1]}" r="5" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>`;
    fig.p20 = svg(300, 280, "Una ruota divisa in 24 settori uguali con una freccia al centro", s); }

  /* probabilità: voti di italiano e matematica */
  fig.p27 = tabella([["Matematica \\ Italiano", "Voto 5", "Voto 6", "Voto 7", "Voto 8"], ["Voto 5", 0, 0, 2, 0], ["Voto 6", 2, 7, 1, 5], ["Voto 7", 2, 1, 3, 9], ["Voto 8", 0, 1, 7, 0]], [170, 66, 66, 66, 66],
    "Tabella dei voti di 40 alunni: nelle righe il voto di matematica, nelle colonne il voto di italiano", {fondi: {"1,0": G1, "2,0": G1, "3,0": G1, "4,0": G1}});
  /* le tabelle più larghe non si rimpiccioliscono troppo sul telefono: si scorrono di lato */
  fig.d01 = fig.d01.replace("<svg ", '<svg style="min-width:430px" '); fig.p27 = fig.p27.replace("<svg ", '<svg style="min-width:400px" ');
  fig.p04 = fig.p04.replace("<svg ", '<svg style="min-width:360px" '); fig.p08 = fig.p08.replace("<svg ", '<svg style="min-width:350px" ');
  return fig;
})();

/* figure di insiemi e logica, formule e tabelle */
const FT = (() => {
  const INK = "#1E2A44", F = 'font-family="Nunito, Arial, sans-serif"', G1 = "#E6EBF2", G2 = "#C9D1DC", BLU = "#2F6FDE";
  const svg = (w, h, et, dentro, minimo) => `<svg viewBox="0 0 ${w} ${h}" width="${w}"${minimo ? ` style="min-width:${minimo}px"` : ""} role="img" aria-label="${et}"><rect width="${w}" height="${h}" fill="#FFFFFF"/>${dentro}</svg>`;
  /* gli attributi in "extra" sostituiscono quelli di base */
  const lab = (x, y, s, size = 14, extra = "") => { const base = {"font-weight":"700", fill:INK, "text-anchor":"middle"};
    for(const m of extra.matchAll(/([\w-]+)="([^"]*)"/g)) base[m[1]] = m[2];
    return `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" ${F} font-size="${size}" dominant-baseline="central" ${Object.entries(base).map(([k, v]) => `${k}="${v}"`).join(" ")}>${s}</text>`; };
  const alone = 'stroke="#FFFFFF" stroke-width="4" paint-order="stroke"';
  function tabella(righe, larg, et, {H = 28, HI = 30, fondi = {}, sx = [], minimo} = {}){
    const W = larg.reduce((a, b) => a + b, 0), xs = larg.map((_, i) => larg.slice(0, i).reduce((a, b) => a + b, 0) + 1);
    let y = 1, s = "";
    righe.forEach((r, ri) => {
      const h = ri === 0 ? HI : (Array.isArray(H) ? H[ri - 1] : H);
      r.forEach((c, ci) => {
        const fondo = fondi[ri + "," + ci] || (ri === 0 ? G1 : "#FFFFFF"), parti = String(c).split("\n");
        const a = sx.includes(ci) && ri > 0, x = a ? xs[ci] + 8 : xs[ci] + larg[ci] / 2;
        s += `<rect x="${xs[ci]}" y="${y}" width="${larg[ci]}" height="${h}" fill="${fondo}" stroke="${INK}" stroke-width="1.2"/>`
          + parti.map((p, k) => lab(x, y + h / 2 + (k - (parti.length - 1) / 2) * 17, p, 13, (a ? 'text-anchor="start" ' : "") + (ri === 0 ? 'font-weight="800"' : 'font-weight="600"'))).join("");
      });
      y += h;
    });
    return svg(W + 2, y + 1, et, s, minimo);
  }
  const punto = (x, y, n, dx = 0, dy = -14) => `<circle cx="${x}" cy="${y}" r="4" fill="${INK}"/>` + lab(x + dx, y + dy, n, 13, alone);
  const ell = (cx, cy, rx, ry, col = INK, w = 2) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
  const fig = {};

  /* ===== insiemi e logica ===== */
  fig.l01 = svg(380, 250, "Diagramma degli sport: tre cerchi calcio, pallavolo e nuoto dentro il rettangolo sport. Aldo è nella parte comune di calcio e pallavolo, fuori dal nuoto; Giacomo è solo nel nuoto; Giovanni è nel rettangolo ma fuori dai cerchi",
    `<rect x="10" y="26" width="360" height="214" rx="20" fill="none" stroke="${INK}" stroke-width="2"/>` + lab(40, 14, "sport", 14)
    + ell(115, 98, 72, 58) + ell(200, 98, 72, 58) + ell(170, 168, 70, 58) + lab(50, 38, "calcio", 13, alone) + lab(290, 40, "pallavolo", 13, alone) + lab(236, 214, "nuoto", 13, alone)
    + punto(158, 80, "Aldo", 0, 17) + punto(160, 200, "Giacomo") + punto(318, 128, "Giovanni"));
  fig.l02 = svg(420, 260, "Diagramma degli sport: il cerchio calcio è tutto dentro il cerchio nuoto; il cerchio danza si sovrappone al nuoto. Luca è nel calcio; Sara è nel nuoto fuori dal calcio; Dino è nella parte comune di nuoto e danza; Mary è solo nella danza",
    lab(36, 14, "SPORT", 14, 'font-weight="800"') + ell(150, 140, 135, 100, "#E8B800", 3) + ell(295, 140, 105, 100, "#2F48D6", 3) + ell(110, 140, 62, 55, "#D9462B", 3)
    + lab(150, 28, "NUOTO", 13, alone) + lab(300, 28, "DANZA", 13, alone) + lab(100, 72, "CALCIO", 13, alone)
    + punto(110, 150, "Luca") + punto(185, 215, "Sara") + punto(240, 150, "Dino") + punto(340, 150, "Mary"));
  fig.l03 = svg(300, 200, "Diagramma di Venn: l'insieme B è tutto dentro l'insieme A; A ha altri elementi fuori da B",
    ell(150, 100, 135, 85) + ell(195, 115, 62, 50) + lab(30, 26, "A", 16) + lab(136, 64, "B", 16)
    + [[60, 80], [95, 140], [110, 55], [115, 175], [200, 88], [178, 132], [222, 130]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${INK}"/>`).join(""));
  fig.l04 = svg(440, 170, "Bilancia a due piatti in equilibrio: a sinistra un peso da 1 kg e mezzo mattone, a destra un mattone intero",
    `<path d="M60 92H380" stroke="${INK}" stroke-width="3"/><rect x="40" y="92" width="120" height="8" rx="4" fill="${G2}" stroke="${INK}" stroke-width="1.5"/><rect x="280" y="92" width="120" height="8" rx="4" fill="${G2}" stroke="${INK}" stroke-width="1.5"/>`
    + `<path d="M220 100V140M190 140H250V160H190Z" fill="${G1}" stroke="${INK}" stroke-width="2"/><circle cx="220" cy="100" r="6" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>`
    + `<path d="M58 92V62Q58 52 68 52H92Q102 52 102 62V92Z" fill="${G1}" stroke="${INK}" stroke-width="2"/><path d="M70 52V44H90V52" fill="none" stroke="${INK}" stroke-width="2"/>` + lab(80, 74, "1 kg", 13)
    + `<rect x="118" y="44" width="26" height="48" fill="#E0A27A" stroke="${INK}" stroke-width="2"/><rect x="312" y="44" width="52" height="48" fill="#E0A27A" stroke="${INK}" stroke-width="2"/>`
    + lab(131, 30, "½", 14) + lab(338, 30, "1 mattone", 13), 360);
  fig.l05 = tabella([["Materia", "Numero di preferenze"], ["Musica", 26], ["Matematica", 18], ["Italiano", 13], ["Inglese", 8]], [130, 170], "Preferenze degli studenti della sezione musicale: musica 26, matematica 18, italiano 13, inglese 8", {sx: [0]});
  { /* i sette diagrammi */
    const D = [
      [[-8, 0, 22, 38], [30, -18, 7, 15], [6, 26, 26, 10]],          // 1
      [[0, -26, 24, 8], [0, 18, 32, 18], [0, 22, 7, 9]],             // 2
      [[-10, 0, 22, 38], [12, -16, 26, 10], [12, 20, 26, 10]],       // 3
      [[0, 0, 28, 42], [0, 0, 19, 31], [0, 0, 9, 18]],               // 4
      [[-12, -8, 28, 16], [12, -2, 28, 16], [-4, 10, 28, 16]],       // 5
      [[-22, 0, 17, 13], [18, -18, 20, 13], [18, 18, 20, 13]],       // 6
      [[-10, 0, 32, 26], [-14, 0, 18, 15], [32, 0, 25, 17]]          // 7
    ];
    const W = 108;
    fig.l08 = svg(W * 7 + 10, 150, "Sette diagrammi con tre insiemi. 1: due insiemi che si intersecano e uno separato. 2: un insieme separato e un insieme con dentro un altro insieme. 3: un insieme grande che ne interseca due separati tra loro. 4: tre insiemi uno dentro l'altro. 5: tre insiemi che si intersecano tutti. 6: tre insiemi separati. 7: un insieme dentro un altro, e un terzo che interseca solo quello esterno",
      D.map((els, i) => { const cx = 10 + W * i + W / 2, cy = 62; return els.map(([dx, dy, rx, ry]) => ell(cx + dx, cy + dy, rx, ry, INK, 1.8)).join("") + lab(cx, 128, "Diagramma " + (i + 1), 12); }).join(""), 640); }

  /* ===== formule e tabelle ===== */
  fig.f01 = tabella([["Europa (E)", 36, 37, 38, 39, 40, 41, 42, 43, 44, 45], ["USA (U)", 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]], [96, ...Array(10).fill(40)],
    "Numeri delle scarpe: in Europa da 36 a 45, negli USA da 4 a 13 (36 corrisponde a 4, 37 a 5 e così via)", {HI: 30, fondi: {"1,0": G1}, minimo: 420});
  { /* indice di massa corporea */
    const X = h => 50 + (h - 150) * 7, Y = p => 290 - (p - 40) * 2.6, soglie = [18.5, 25, 30, 35, 40];
    const curva = b => { const p = []; for(let h = 150; h <= 210; h += 2) p.push([X(h), Y(Math.min(130, b * (h / 100) ** 2))]); return p; };
    const zone = [["sottopeso", "#AEB8C6"], ["peso forma", "#FFFFFF"], ["sovrappeso", "#EEF1F5"], ["leggera obesità", "#D5DBE4"], ["obesità", "#AEB8C6"], ["grave obesità", "#8A93A3"]];
    let s = "";
    const lim = [0, ...soglie, 99];
    zone.forEach(([n, col], i) => { const giu = lim[i] ? curva(lim[i]) : [[X(150), Y(40)], [X(210), Y(40)]], su = lim[i + 1] < 99 ? curva(lim[i + 1]) : [[X(150), Y(130)], [X(210), Y(130)]];
      const pts = [...giu, ...su.reverse()].map(([x, y]) => [x, Math.min(Y(40), Math.max(Y(130), y))]);
      s += `<polygon points="${pts.map(p => p.map(v => v.toFixed(1)).join(",")).join(" ")}" fill="${col}" stroke="none"/>`; });
    for(let h = 150; h <= 210; h += 5) s += `<path d="M${X(h)} ${Y(40)}V${Y(130)}" stroke="#5A6680" stroke-width=".7" stroke-dasharray="3 3"/>` + lab(X(h), Y(40) + 14, h, 11);
    for(let p = 40; p <= 130; p += 10) s += `<path d="M${X(150)} ${Y(p)}H${X(210)}" stroke="#5A6680" stroke-width=".7" stroke-dasharray="3 3"/>` + lab(X(150) - 16, Y(p), p, 11);
    s += soglie.map(b => `<polyline points="${curva(b).map(p => p.map(v => v.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="${INK}" stroke-width="1.4"/>`).join("");
    const nomi = [["sottopeso", 196, 54], ["peso forma", 195, 84], ["sovrappeso", 182, 90], ["leggera obesità", 170, 94], ["obesità", 163, 99], ["grave obesità", 158, 118]];
    s += nomi.map(([n, h, p]) => lab(X(h), Y(p), n, 12, alone + ` font-weight="800" transform="rotate(-20 ${X(h).toFixed(1)} ${Y(p).toFixed(1)})"`)).join("");
    fig.f03 = svg(500, 340, "Grafico dell'indice di massa corporea: in orizzontale l'altezza da 150 a 210 cm, in verticale il peso da 40 a 130 kg; le curve dividono le zone sottopeso, peso forma, sovrappeso, leggera obesità, obesità e grave obesità",
      s + `<rect x="${X(150)}" y="${Y(130)}" width="${X(210) - X(150)}" height="${Y(40) - Y(130)}" fill="none" stroke="${INK}" stroke-width="1.6"/>` + lab((X(150) + X(210)) / 2, 330, "Altezza (cm)", 12) + lab(14, (Y(40) + Y(130)) / 2, "Peso (kg)", 12, 'transform="rotate(-90 14 ' + ((Y(40) + Y(130)) / 2) + ')"'), 420); }
  fig.f04 = tabella([["", "Eurostar 856", "Eurostar 945"], ["Roma", "8:30", "10:45"], ["Firenze", "10:14", "?"], ["Bologna", "11:16", "13:31"], ["Milano", "13:04", "15:19"]], [100, 120, 120],
    "Orari dei treni: Eurostar 856 parte da Roma alle 8:30, è a Firenze alle 10:14, a Bologna alle 11:16, a Milano alle 13:04; Eurostar 945 parte da Roma alle 10:45, a Firenze non si sa, a Bologna alle 13:31, a Milano alle 15:19", {sx: [0], fondi: {"1,0": G1, "2,0": G1, "3,0": G1, "4,0": G1}});
  { /* i quattro grafici del cinema */
    const graf = (ox, oy, f, n) => { const X = v => ox + 30 + v * 15, Y = v => oy + 130 - v * 1.7; let s = `<rect x="${ox}" y="${oy}" width="230" height="170" fill="#FFFFFF" stroke="${INK}" stroke-width="1.2"/>`;
      for(let v = 0; v <= 70; v += 10) s += `<path d="M${X(0)} ${Y(v)}H${X(12)}" stroke="#D5DBE4" stroke-width="1"/>` + lab(X(0) - 12, Y(v), v, 10);
      for(let k = 0; k <= 12; k += 2) s += lab(X(k), Y(0) + 11, k, 10);
      s += `<path d="M${X(0)} ${Y(0)}H${X(12)}M${X(0)} ${Y(0)}V${Y(72)}" stroke="${INK}" stroke-width="1.5"/>`;
      for(let k = 0; k <= 10; k++) s += `<rect x="${X(k) - 3}" y="${Y(f(k)) - 3}" width="6" height="6" transform="rotate(45 ${X(k)} ${Y(f(k))})" fill="${INK}"/>`;
      return s + lab(ox + 115, oy + 158, "Grafico " + n, 13, 'font-weight="800"') + lab(X(0) + 9, oy + 9, "S", 11, 'font-style="italic"') + lab(X(12) + 4, Y(0) - 10, "n", 11, 'font-style="italic"'); };
    fig.f05 = svg(480, 360, "Quattro grafici del costo S al variare del numero n di spettacoli. Grafico 1: parte da 12 e cresce sempre più piano. Grafico 2: resta sempre a 12. Grafico 3: parte da 0 e cresce di 5 a ogni spettacolo. Grafico 4: parte da 12 e cresce di 5 a ogni spettacolo",
      graf(5, 5, k => 12 + 11 * Math.sqrt(k) * 1.0, 1) + graf(245, 5, () => 12, 2) + graf(5, 185, k => 5 * k, 3) + graf(245, 185, k => 12 + 5 * k, 4), 420); }
  { /* la forbice da potare */
    fig.f06 = svg(420, 170, "Schema di una forbice da potare: le lame sono corte, a sinistra del perno fisso; i manici sono molto lunghi. L è la distanza tra il perno e il punto di taglio, M la distanza tra il perno e l'impugnatura",
      `<path d="M30 70Q50 40 92 66L100 74Q60 70 30 70Z" fill="#5A6680" stroke="${INK}" stroke-width="1.5"/><path d="M30 78Q60 88 92 80L100 74Q60 96 30 78Z" fill="#8A93A3" stroke="${INK}" stroke-width="1.5"/>`
      + `<path d="M100 74L380 24M100 74L380 124" stroke="#AEB8C6" stroke-width="10" stroke-linecap="round"/><path d="M330 33L390 22M330 115L390 126" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>`
      + `<circle cx="100" cy="74" r="6" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>` + lab(100, 100, "perno fisso", 12, alone)
      + `<path d="M48 140H100M100 140H360" stroke="${INK}" stroke-width="1.4"/><path d="M48 134V146M100 134V146M360 134V146" stroke="${INK}" stroke-width="1.4"/>` + lab(74, 156, "L", 14, 'font-style="italic"') + lab(230, 156, "M", 14, 'font-style="italic"'), 340); }
  fig.f07 = tabella([["km", "Nome casello"], ["0", "Firenze-Peretola"], ["4,2", "Firenze Ovest"], ["9", "Prato Est"], ["16,8", "Prato Ovest"], ["27,4", "Pistoia"], ["39", "Montecatini Terme"], ["46,4", "Chiesina Uzzanese"], ["49,3", "Altopascio"], ["57,2", "Capannori"], ["66", "Lucca"], ["81", "Pisa Nord"]], [70, 180],
    "Caselli dell'autostrada A11 con la distanza da Firenze-Peretola: Firenze Ovest 4,2 km, Prato Est 9, Prato Ovest 16,8, Pistoia 27,4, Montecatini Terme 39, Chiesina Uzzanese 46,4, Altopascio 49,3, Capannori 57,2, Lucca 66, Pisa Nord 81", {sx: [1], H: 26});
  fig.f09 = tabella([["", "City car", "Economica", "Automatica"], ["Prezzo per una settimana", "207,65 €", "213,24 €", "231,14 €"], ["GPS", "14,50 € al giorno", "15,40 € al giorno", "17,00 € al giorno"],
    ["Seggiolino per un bambino", "non si può\nmontare", "7,30 € al giorno", "7,30 € al giorno"], ["Portascì", "39,80 € per\ntutto il noleggio", "39,80 € per\ntutto il noleggio", "45 € per\ntutto il noleggio"], ["Assicurazione aggiuntiva", "8,40 € al giorno", "9,00 € al giorno", "9,50 € al giorno"]],
    [130, 130, 130, 130], "Offerte di noleggio. Prezzo per una settimana: city car 207,65 euro, economica 213,24, automatica 231,14. GPS al giorno: 14,50, 15,40, 17,00. Seggiolino al giorno: non si può montare, 7,30, 7,30. Portascì per tutto il noleggio: 39,80, 39,80, 45. Assicurazione aggiuntiva al giorno: 8,40, 9,00, 9,50",
    {HI: 30, H: [42, 30, 42, 42, 42], fondi: {"1,0": G1, "2,0": G1, "3,0": G1, "4,0": G1, "5,0": G1}, minimo: 460}).replace(/>Prezzo per una settimana</, ">Prezzo settimana<").replace(/>Seggiolino per un bambino</, ">Seggiolino<").replace(/>Assicurazione aggiuntiva</, ">Assicurazione<");
  { /* la piscina */
    const X = n => 60 + n * 12, Y = c => 280 - c * 1.6; let s = "";
    for(let n = 0; n <= 30; n += 5) s += `<path d="M${X(n)} ${Y(0)}V${Y(160)}" stroke="#D5DBE4" stroke-width="1"/>` + lab(X(n), Y(0) + 14, n, 11);
    for(let c = 0; c <= 160; c += 20) s += `<path d="M${X(0)} ${Y(c)}H${X(30)}" stroke="#D5DBE4" stroke-width="1"/>` + lab(X(0) - 16, Y(c), c, 11);
    s += `<path d="M${X(0)} ${Y(0)}H${X(30)}M${X(0)} ${Y(0)}V${Y(165)}" stroke="${INK}" stroke-width="1.8"/><path d="M${X(0)} ${Y(0)}L${X(30)} ${Y(150)}" stroke="${INK}" stroke-width="3"/><path d="M${X(0)} ${Y(75)}H${X(30)}" stroke="${BLU}" stroke-width="3" stroke-dasharray="10 6"/>`
      + `<rect x="${X(21)}" y="${Y(152)}" width="74" height="22" fill="#FFFFFF" stroke="${INK}" stroke-width="1.2"/>` + lab(X(21) + 37, Y(152) + 11, "retta 1", 12)
      + `<rect x="${X(23)}" y="${Y(68)}" width="74" height="22" fill="#FFFFFF" stroke="${BLU}" stroke-width="1.2"/>` + lab(X(23) + 37, Y(68) + 11, "retta 2", 12, `fill="${BLU}"`)
      + lab((X(0) + X(30)) / 2, 312, "numero di ingressi", 12) + lab(16, (Y(0) + Y(160)) / 2, "costo totale (euro)", 12, 'transform="rotate(-90 16 ' + ((Y(0) + Y(160)) / 2) + ')"');
    fig.f10 = svg(460, 324, "Grafico delle offerte della piscina: la retta 1 parte da 0 e sale fino a 150 euro con 30 ingressi; la retta 2, tratteggiata, resta sempre a 75 euro", s, 380); }
  { /* gli stipendi */
    const tabA = tabella([["Anno", "Stipendio annuo\nin euro"], ["1°", "34 000"], ["2°", "34 500"], ["3°", "35 500"], ["4°", "37 000"], ["dal 5°", "+1 500 euro\nall'anno"]], [70, 130], "", {HI: 42, H: [26, 26, 26, 26, 42]});
    const X = a => 290 + a * 20, Y = v => 240 - v * 4; let g = "";
    for(let a = 1; a <= 11; a++) g += `<path d="M${X(a)} ${Y(0)}V${Y(50)}" stroke="#D5DBE4" stroke-width="1"/>` + lab(X(a), Y(0) + 13, a + "°", 10);
    for(let v = 0; v <= 50; v += 5) g += `<path d="M${X(0)} ${Y(v)}H${X(11.5)}" stroke="#D5DBE4" stroke-width="1"/>` + lab(X(0) - 12, Y(v), v, 10);
    g += `<path d="M${X(0)} ${Y(0)}H${X(11.5)}M${X(0)} ${Y(0)}V${Y(51)}" stroke="${INK}" stroke-width="1.6"/><path d="M${X(1)} ${Y(30)}L${X(10)} ${Y(45)}" stroke="${BLU}" stroke-width="3" stroke-dasharray="6 4"/>`
      + lab(X(6), Y(0) + 30, "Anno", 12) + lab(X(0) + 4, Y(51) - 10, "migliaia di euro", 11, 'text-anchor="start"');
    fig.f11 = svg(540, 290, "Azienda A: tabella con lo stipendio annuo, 34 000 euro il 1° anno, 34 500 il 2°, 35 500 il 3°, 37 000 il 4°, poi 1 500 euro in più ogni anno. Azienda B: grafico che cresce in modo regolare da 30 mila euro il 1° anno a 45 mila euro il 10° anno",
      lab(105, 14, "Azienda A", 14, 'font-weight="800"') + `<g transform="translate(5 30)">${tabA.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</g>` + lab(470, 14, "Azienda B", 14, 'font-weight="800"') + g, 440); }
  fig.f12 = tabella([["Volo", "Partenza", "Arrivo", "Prezzo ($)"], ["Z1", "Atlanta", "Chicago", "145,99"], ["Z2", "Atlanta", "Denver", "130,49"], ["Z3", "Atlanta", "Dallas", "171,35"], ["Z4", "Atlanta", "Toronto", "200,01"],
    ["Z5", "Chicago", "Los Angeles", "101,99"], ["Z6", "Denver", "Los Angeles", "71,50"], ["Z7", "Dallas", "Los Angeles", "90,99"], ["Z8", "Toronto", "Los Angeles", "50,00"]], [50, 90, 110, 90],
    "Voli: Z1 Atlanta-Chicago 145,99 dollari, Z2 Atlanta-Denver 130,49, Z3 Atlanta-Dallas 171,35, Z4 Atlanta-Toronto 200,01, Z5 Chicago-Los Angeles 101,99, Z6 Denver-Los Angeles 71,50, Z7 Dallas-Los Angeles 90,99, Z8 Toronto-Los Angeles 50,00");
  fig.f13 = tabella([["Contratto", "Importo fisso\nmensile", "Minuto diurno\n(8-18)", "Minuto notturno\n(18-8)", "Minuti gratis\nal mese"], ["A", "20 zed", "3 zed", "1 zed", "180"], ["B", "15 zed", "2 zed", "2 zed", "120"]],
    [80, 100, 110, 120, 100], "Contratti telefonici. A: 20 zed al mese, 3 zed al minuto di giorno, 1 zed di notte, 180 minuti gratis. B: 15 zed al mese, 2 zed al minuto di giorno e di notte, 120 minuti gratis", {HI: 44, minimo: 420});
  fig.f14 = tabella([["Intervallo", "Tempo di raffreddamento"], ["95 °C → 90 °C", "2 minuti e 10 secondi"], ["90 °C → 85 °C", "3 minuti e 19 secondi"], ["85 °C → 80 °C", "4 minuti e 48 secondi"], ["80 °C → 75 °C", "6 minuti e 55 secondi"], ["75 °C → 70 °C", "9 minuti e 43 secondi"]], [130, 190],
    "Tempi di raffreddamento ogni 5 gradi: da 95 a 90 gradi 2 minuti e 10 secondi, poi 3 minuti e 19 secondi, 4 minuti e 48 secondi, 6 minuti e 55 secondi, 9 minuti e 43 secondi");
  fig.f16 = tabella([["Linea A", "Linea B", "Linea C"], ["13:07", "13:10", "13:05"], ["13:22", "13:30", "13:35"], ["13:37", "13:50", ""], ["13:52", "", ""]], [100, 100, 100],
    "Orari degli autobus alla fermata. Linea A: 13:07, 13:22, 13:37, 13:52. Linea B: 13:10, 13:30, 13:50. Linea C: 13:05, 13:35");
  return fig;
})();

/* figure dell'esempio di prova INVALSI 2022-2023 (terza media) */
const P23 = (() => {
  const INK = "#1E2A44", F = 'font-family="Nunito, Arial, sans-serif"', G1 = "#E6EBF2", G2 = "#C9D1DC", G3 = "#8A93A3", BLU = "#2F6FDE", ROSSO = "#D7263D";
  const svg = (w, h, et, dentro, minimo) => `<svg viewBox="0 0 ${w} ${h}" width="${w}"${minimo ? ` style="min-width:${minimo}px"` : ""} role="img" aria-label="${et}"><rect width="${w}" height="${h}" fill="#FFFFFF"/>${dentro}</svg>`;
  const lab = (x, y, s, size = 14, extra = "") => { const base = {"font-weight":"700", fill:INK, "text-anchor":"middle"};
    for(const m of extra.matchAll(/([\w-]+)="([^"]*)"/g)) base[m[1]] = m[2];
    return `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" ${F} font-size="${size}" dominant-baseline="central" ${Object.entries(base).map(([k, v]) => `${k}="${v}"`).join(" ")}>${s}</text>`; };
  const alone = 'stroke="#FFFFFF" stroke-width="4" paint-order="stroke"';
  const seg = (a, b, extra = "") => `<line x1="${(+a[0]).toFixed(1)}" y1="${(+a[1]).toFixed(1)}" x2="${(+b[0]).toFixed(1)}" y2="${(+b[1]).toFixed(1)}" stroke="${INK}" stroke-width="2" stroke-linecap="round" ${extra}/>`;
  const pol = (pts, fill = "none", extra = "") => `<polygon points="${pts.map(p => p.map(v => (+v).toFixed(1)).join(",")).join(" ")}" fill="${fill}" stroke="${INK}" stroke-width="2" stroke-linejoin="round" ${extra}/>`;
  function tabella(righe, larg, et, {H = 28, HI = 30, fondi = {}, sx = [], minimo} = {}){
    const xs = larg.map((_, i) => larg.slice(0, i).reduce((a, b) => a + b, 0) + 1); let y = 1, s = "";
    righe.forEach((r, ri) => { const h = ri === 0 ? HI : H;
      r.forEach((c, ci) => { if(c === null) return; const span = Array.isArray(c) ? c[1] : 1, txt = Array.isArray(c) ? c[0] : c, w = larg.slice(ci, ci + span).reduce((a, b) => a + b, 0);
        const fondo = fondi[ri + "," + ci] || (ri === 0 ? G1 : "#FFFFFF"), parti = String(txt).split("\n"), a = sx.includes(ci) && ri > 0, x = a ? xs[ci] + 8 : xs[ci] + w / 2;
        s += `<rect x="${xs[ci]}" y="${y}" width="${w}" height="${h}" fill="${fondo}" stroke="${INK}" stroke-width="1.2"/>`
          + parti.map((p, k) => lab(x, y + h / 2 + (k - (parti.length - 1) / 2) * 17, p, 13, (a ? 'text-anchor="start" ' : "") + (ri === 0 ? 'font-weight="800"' : 'font-weight="600"'))).join(""); });
      y += h; });
    return svg(larg.reduce((a, b) => a + b, 0) + 2, y + 1, et, s, minimo);
  }
  const fig = {};

  /* D1: triangolo rettangolo isoscele con l'angolo esterno α */
  { const A = [120, 170], C = [380, 170], B = [250, 40];
    fig.d01 = svg(420, 200, "Triangolo ABC rettangolo in B con angoli di 45° in A e in C; il lato AC sta sulla semiretta r, che prosegue a sinistra di A; α è l'angolo esterno in A",
      seg([20, 170], C, 'stroke-width="1.6"') + pol([A, B, C], "#F6E6DE") + `<path d="M${A[0] - 28} 170A28 28 0 0 1 ${A[0] + 28 * Math.cos(Math.PI / 4) * -1 + 2 * 28 * Math.cos(Math.PI / 4)} ${170 - 28 * Math.sin(Math.PI / 4)}" fill="#DDF0DD" stroke="${INK}" stroke-width="1.6"/>`
      + lab(A[0] + 44, 154, "45°", 14) + lab(C[0] - 44, 154, "45°", 14) + lab(A[0] - 22, 128, "α", 18, 'font-style="italic"') + lab(A[0], 188, "A", 14) + lab(C[0], 188, "C", 14) + lab(B[0], 26, "B", 14) + lab(34, 156, "r", 15, 'font-style="italic"')); }

  /* D2: il righello in centimetri e in pollici */
  { const k = 30, x0 = 20, cm0 = 9, X = c => x0 + (c - cm0) * k; let s = `<rect x="10" y="60" width="560" height="80" fill="#FFF8DC" stroke="${INK}" stroke-width="1.5"/>`;
    for(let c = 9; c <= 27; c += .5) s += `<path d="M${X(c)} 60v${c % 1 ? 8 : 14}" stroke="${INK}" stroke-width="1.2"/>` + (c % 1 ? "" : lab(X(c), 84, c, 12));
    for(let p = 3.5; p <= 10.75; p += .25){ const x = X(p * 2.54); if(x < 12 || x > 568) continue; const intero = p % 1 === 0; s += `<path d="M${x.toFixed(1)} 140v-${intero ? 14 : p % .5 ? 6 : 9}" stroke="${INK}" stroke-width="1.2"/>` + (intero ? lab(x, 116, p, 12) : ""); }
    s += `<path d="M${X(14)} 40H${X(19)}" stroke="${ROSSO}" stroke-width="4"/>` + lab(X(14) - 8, 36, "A", 14) + lab(X(19) + 8, 36, "B", 14) + lab(510, 50, "centimetri", 12) + lab(530, 152, "pollici", 12);
    fig.d02 = svg(580, 165, "Righello con due scale: in alto i centimetri da 9 a 27, in basso i pollici da 4 a 10. Il segmento AB va da 14 a 19 centimetri", s, 460); }

  /* D3: esagono regolare con le 9 diagonali */
  { const c = [150, 140], r = 110, V = [0, 1, 2, 3, 4, 5].map(i => [c[0] + r * Math.cos(i * Math.PI / 3), c[1] + r * Math.sin(i * Math.PI / 3)]);
    const col = ["#D7263D", "#2F6FDE", "#2E9E4F"]; let s = pol(V, "none", 'stroke-width="3"');
    let n = 0; for(let i = 0; i < 6; i++) for(let j = i + 2; j < 6; j++){ if(i === 0 && j === 5) continue; s += `<line x1="${V[i][0].toFixed(1)}" y1="${V[i][1].toFixed(1)}" x2="${V[j][0].toFixed(1)}" y2="${V[j][1].toFixed(1)}" stroke="${col[n++ % 3]}" stroke-width="2.4" stroke-linecap="round"/>`; }
    fig.d03 = svg(300, 280, "Esagono regolare con tutte le sue diagonali disegnate", s); }

  /* D4: la squadra che scorre lungo il righello */
  { const sq = [[90, 70], [250, 70], [90, 230]];
    fig.d04 = svg(400, 285, "Una squadra con un lato appoggiato sulla retta a, orizzontale; un righello inclinato appoggiato all'altro lato della squadra; una freccia indica di far scorrere la squadra lungo il righello, verso l'alto a destra",
      `<path d="M10 70H390" stroke="${INK}" stroke-width="2" stroke-dasharray="8 6"/>` + lab(40, 56, "retta a", 13, 'font-style="italic"')
      + pol(sq, "#E6EBF2") + pol([[112, 92], [196, 92], [112, 176]], "#FFFFFF", 'stroke-width="1.5"')
      + pol([[78, 250], [100, 236 + 30], [300, 54], [278, 40]].map(([x, y]) => [x, y]), "#C9D3FF")
      + `<path d="M210 40L250 10" stroke="${INK}" stroke-width="2.4"/><path d="M250 10l-12 2 6 9z" fill="${INK}"/>`); }

  /* D5: tre quadrati, il triangolo rettangolo, l'arco */
  { /* lato del quadrato grigio = 5 unità; triangolo BHC rettangolo in H con BH = 4 e HC = 3 */
    const A = [40, 40], B = [200, 40], C = [200, 200], D = [40, 200], H = [276.8, 142.4], w = [57.6, 76.8];
    const Cw = [C[0] + w[0], C[1] + w[1]], Hw = [H[0] + w[0], H[1] + w[1]];
    fig.d05 = svg(380, 320, "Il quadrato ABCD, grigio tranne un quadrato bianco nell'angolo in C; sul lato BC un triangolo rettangolo con il cateto lungo 4 m attaccato a B e, sull'altro cateto, un secondo quadrato bianco uguale al primo; sotto, un arco di centro C che unisce i due quadrati bianchi",
      pol([A, B, C, D], "#AEB4BD") + pol([[104, 104], [200, 104], C, [104, 200]], "#FFFFFF") + pol([B, H, C], "#FFFFFF") + pol([H, C, Cw, Hw], "#FFFFFF")
      + `<path d="M104 200A96 96 0 0 0 ${Cw[0]} ${Cw[1]}" fill="none" stroke="${INK}" stroke-width="2"/>`
      + lab(A[0] - 10, A[1] - 12, "A", 14) + lab(B[0] + 4, B[1] - 14, "B", 14) + lab(C[0] - 12, C[1] - 12, "C", 14, alone) + lab(D[0] - 10, D[1] + 14, "D", 14)
      + lab(258, 78, "4 m", 14, alone)); }

  /* D6: le due confezioni di cereali */
  { const box = (x, y, w, h, d, nome) => { const dx = d * .6, dy = d * .5; return pol([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], G2) + pol([[x, y], [x + dx, y - dy], [x + w + dx, y - dy], [x + w, y]], G3) + pol([[x + w, y], [x + w + dx, y - dy], [x + w + dx, y + h - dy], [x + w, y + h]], G1) + lab(x + w / 2, y + h / 2, nome, 12, 'font-weight="700"'); };
    fig.d06 = svg(420, 270, "Confezione singola: alta 10 cm, larga 5 cm, profonda 3 cm. Confezione famiglia: alta 20 cm, larga 10 cm, profonda 6 cm",
      box(40, 140, 50, 100, 30, "singola") + lab(24, 190, "10 cm", 12, 'transform="rotate(-90 24 190)"') + lab(65, 254, "5 cm", 12) + lab(118, 236, "3 cm", 12)
      + box(200, 40, 100, 200, 60, "famiglia") + lab(184, 140, "20 cm", 12, 'transform="rotate(-90 184 140)"') + lab(250, 254, "10 cm", 12) + lab(352, 236, "6 cm", 12)); }

  /* D7: triangolo sulla quadrettatura */
  { const k = 32, X = c => 20 + c * k, Y = r => 220 - r * k; let s = "";
    for(let c = 0; c <= 14; c++) s += `<path d="M${X(c)} ${Y(0) + 10}V${Y(6)}" stroke="#D5DBE4" stroke-width="1" stroke-dasharray="4 3"/>`;
    for(let r = 0; r <= 6; r++) s += `<path d="M${X(0)} ${Y(r)}H${X(14)}" stroke="#D5DBE4" stroke-width="1" stroke-dasharray="4 3"/>`;
    const A = [X(3), Y(0)], B = [X(11), Y(0)], C = [X(2), Y(3)];
    const cx = X(7), ra = 6.23 * k, rb = 5 * k;
    s += `<path d="M${cx - ra} ${Y(0)}A${ra} ${rb} 0 0 1 ${cx + ra} ${Y(0)}" fill="none" stroke="${INK}" stroke-width="2"/>` + pol([A, B, C], "none") + `<circle cx="${C[0]}" cy="${C[1]}" r="3.5" fill="${INK}"/>`
      + lab(A[0], A[1] + 16, "A", 14) + lab(B[0] + 4, B[1] + 16, "B", 14) + lab(C[0] - 14, C[1] - 12, "C", 14) + seg([X(12.6), Y(5.8)], [X(13.6), Y(5.8)]) + lab(X(13.1), Y(5.8) - 12, "1 cm", 12);
    fig.d07 = svg(490, 250, "Triangolo ABC su una quadrettatura con quadretti di 1 cm: la base AB è lunga 8 quadretti e il vertice C è 3 quadretti sopra la retta di AB", s, 380); }

  /* D13: retta dei numeri tra 0,288 e 0,315 */
  { const X = m => 30 + (m - 287) * 22; let s = `<path d="M20 60H${X(316) + 6}" stroke="${INK}" stroke-width="2"/>`;
    for(let m = 287; m <= 315; m++) s += `<path d="M${X(m)} ${m % 10 === 0 && false ? 50 : 54}V66" stroke="${INK}" stroke-width="${m === 290 || m === 310 ? 2.6 : 1.4}"/>`;
    s += lab(X(290), 40, "0,29", 13) + lab(X(310), 40, "0,31", 13);
    [["a", 289], ["b", 300], ["c", 305], ["d", 313]].forEach(([n, m]) => { s += `<path d="M${X(m)} 92V74" stroke="${INK}" stroke-width="2"/><path d="M${X(m)} 72l-5 8h10z" fill="${INK}"/>` + lab(X(m), 104, n, 14, 'font-style="italic"'); });
    fig.d13 = svg(680, 120, "Retta dei numeri con tacche ogni millesimo; sono indicati 0,29 e 0,31; le frecce a, b, c, d indicano quattro posizioni", s, 520); }

  /* D14: retta da 0 a 10^4 */
  { const X = i => 30 + i * 48; let s = `<path d="M20 50H${X(10) + 24}" stroke="${INK}" stroke-width="2"/><path d="M${X(10) + 24} 50l-10 -5v10z" fill="${INK}"/>`;
    for(let i = 0; i <= 10; i++) s += `<path d="M${X(i)} 44V56" stroke="${INK}" stroke-width="1.6"/>`;
    s += `<circle cx="${X(0)}" cy="50" r="4" fill="${INK}"/><circle cx="${X(1)}" cy="50" r="4" fill="${INK}"/><circle cx="${X(10)}" cy="50" r="4" fill="${INK}"/>`
      + lab(X(0), 72, "0", 14) + lab(X(10), 74, "10⁴", 14) + lab(X(1), 26, "A", 14) + `<path d="M${X(1)} 100V64" stroke="${INK}" stroke-width="2"/><path d="M${X(1)} 60l-5 8h10z" fill="${INK}"/>`;
    fig.d14 = svg(560, 110, "Retta dei numeri da 0 a 10 alla quarta, divisa in 10 parti uguali; il punto A è sulla prima tacca dopo lo 0", s, 420); }

  /* D15: grafici di y = x² e y = x³ */
  { const X = x => 50 + x * 100, Y = y => 380 - y * 34; let s = "";
    for(let x = 0; x <= 3.6001; x += .2) s += `<path d="M${X(x)} ${Y(0)}V${Y(10)}" stroke="#D5DBE4" stroke-width="1"/>` + (Math.round(x * 10) % 4 === 0 ? lab(X(x), Y(0) + 14, String(+x.toFixed(1)).replace(".", ","), 11) : "");
    for(let y = 0; y <= 10; y++) s += `<path d="M${X(0)} ${Y(y)}H${X(3.6)}" stroke="#D5DBE4" stroke-width="1"/>` + lab(X(0) - 14, Y(y), y, 11);
    const curva = (f, max) => { const p = []; for(let x = 0; x <= max; x += .02) p.push(`${X(x).toFixed(1)},${Y(f(x)).toFixed(1)}`); return p.join(" "); };
    s += `<polyline points="${curva(x => x * x, 3.16)}" fill="none" stroke="${INK}" stroke-width="2.6"/><polyline points="${curva(x => x ** 3, 2.15)}" fill="none" stroke="${BLU}" stroke-width="2.6"/>`
      + `<path d="M${X(0)} ${Y(0)}H${X(3.7)}M${X(0)} ${Y(0)}V${Y(10.3)}" stroke="${INK}" stroke-width="1.8"/>`
      + `<path d="M${X(0)} ${Y(5.832)}H${X(1.8)}V${Y(0)}" fill="none" stroke="${ROSSO}" stroke-width="1.4" stroke-dasharray="5 4"/><circle cx="${X(1.8)}" cy="${Y(5.832)}" r="4" fill="${ROSSO}"/>`
      + lab(X(2.38), Y(9.2), "y = x³", 14, `fill="${BLU}" font-style="italic" ` + alone) + lab(X(3.05), Y(7.4), "y = x²", 14, 'font-style="italic" ' + alone) + lab(X(3.62), Y(0) - 12, "x", 13, 'font-style="italic"') + lab(X(0) + 12, Y(10.2), "y", 13, 'font-style="italic"');
    fig.d15 = svg(440, 410, "Grafici delle funzioni y = x al quadrato e y = x al cubo per x da 0 a 3,6; è segnato l'esempio di 1,8 al cubo, circa 5,8", s, 360); }

  /* D17: le prime tre figure della sequenza */
  { const k = 20; let s = "";
    [1, 2, 3].forEach((n, i) => { const x0 = 20 + [0, 100, 220][i], y0 = 40, lato = (n + 2) * k;
      s += `<rect x="${x0}" y="${y0}" width="${lato}" height="${lato}" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>`;
      for(let a = 1; a < n + 2; a++) s += `<path d="M${x0 + a * k} ${y0}V${y0 + lato}M${x0} ${y0 + a * k}H${x0 + lato}" stroke="#C9D1DC" stroke-width="1"/>`;
      s += `<rect x="${x0 + k}" y="${y0 + k}" width="${n * k}" height="${n * k}" fill="#8A93A3" stroke="${INK}" stroke-width="2"/>` + lab(x0 + lato / 2, 22, "Figura " + n, 14); });
    fig.d17 = svg(360, 150, "Figura 1: un quadratino grigio con intorno una cornice di 8 quadretti bianchi. Figura 2: quadrato grigio 2 per 2 con una cornice di 12 quadretti bianchi. Figura 3: quadrato grigio 3 per 3 con una cornice di 16 quadretti bianchi", s); }

  /* D18: tabella dei rifiuti e grafico */
  fig.d18 = tabella([["Regione", "Rifiuti prodotti", "Smaltiti in discarica"], ["Piemonte", "2 160", "910"], ["Valle d'Aosta", "78", "45"], ["Lombardia", "4 824", "322"], ["Trentino-Alto Adige", "522", "134"], ["Veneto", "2 305", "318"],
    ["Friuli-Venezia Giulia", "575", "71"], ["Liguria", "962", "714"], ["Emilia-Romagna", "2 919", "727"], ["Totale Nord Italia", "14 345", "3 241"]], [170, 120, 150],
    "Rifiuti prodotti e smaltiti in discarica nel 2011, in migliaia di tonnellate: Piemonte 2160 e 910; Valle d'Aosta 78 e 45; Lombardia 4824 e 322; Trentino-Alto Adige 522 e 134; Veneto 2305 e 318; Friuli-Venezia Giulia 575 e 71; Liguria 962 e 714; Emilia-Romagna 2919 e 727; totale Nord Italia 14345 e 3241",
    {sx: [0], fondi: {"9,0": G1, "9,1": G1, "9,2": G1}});
  { const Y = v => 230 - v * .08; let s = "";
    for(let v = 0; v <= 2500; v += 500) s += `<path d="M60 ${Y(v)}H330" stroke="#D5DBE4" stroke-width="1"/>` + lab(46, Y(v), v, 11);
    [[2160, 910], [2305, 318]].forEach(([p, d], i) => { const x = 90 + i * 130; s += `<rect x="${x}" y="${Y(p)}" width="34" height="${p * .08}" fill="#5A6680"/><rect x="${x + 40}" y="${Y(d)}" width="34" height="${d * .08}" fill="#AEB8C6"/>` + lab(x + 37, 246, "Regione " + (i + 1), 13); });
    s += `<rect x="350" y="100" width="12" height="12" fill="#5A6680"/>` + lab(368, 106, "Rifiuti prodotti", 12, 'text-anchor="start"') + `<rect x="350" y="124" width="12" height="12" fill="#AEB8C6"/>` + lab(368, 130, "Smaltiti in discarica", 12, 'text-anchor="start"')
      + lab(16, 130, "migliaia di tonnellate", 11, 'transform="rotate(-90 16 130)"');
    fig.d18b = svg(500, 262, "Grafico a barre: Regione 1 ha circa 2160 migliaia di tonnellate di rifiuti prodotti e circa 910 smaltiti in discarica; Regione 2 circa 2300 prodotti e circa 320 smaltiti", s, 420); }

  /* D19: le due tabelle dei docenti */
  { const t1 = tabella([[["Docenti scuola primaria", 3]], ["% laureati", "% diplomati", "% totale"], ["46,2", "53,8", "100"]], [110, 110, 100], "");
    const t2 = tabella([[["Docenti scuola secondaria di I grado", 3]], ["% laureati", "% diplomati", "% totale"], ["95,8", "4,2", "100"]], [110, 110, 100], "");
    const dentro = t => t.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
    fig.d19 = svg(330, 196, "Scuola primaria: 46,2% docenti laureati, 53,8% diplomati. Scuola secondaria di primo grado: 95,8% laureati, 4,2% diplomati", `<g>${dentro(t1)}</g><g transform="translate(0 104)">${dentro(t2)}</g>`); }

  fig.d20 = tabella([["Caramelle nella confezione", "Frequenza"], ["39", "3"], ["40", "2"], ["41", "1"], ["42", "1"], ["44", "2"]], [200, 100],
    "Caramelle in 9 confezioni: 3 confezioni da 39, 2 da 40, 1 da 41, 1 da 42, 2 da 44");
  return fig;
})();

const QUESITI = [
  /* ===== Numeri relativi · 3ª media (quesiti adattati dalle prove INVALSI) ===== */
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
   spiegazione:"Si fa la prova al contrario: 12 · (−6) = −72. Infatti (−72) : (−6) = +12."},
  /* ===== Circonferenza e cerchio · 3ª media (quesiti adattati dalle prove INVALSI) ===== */
  {id:"cc-01", classe:"3ª", ambito:"Spazio e figure", capitolo:"Circonferenza e cerchio", tipo:"numero", figura:GEO.c01, giusta:25, unita:"cm",
   testo:"La circonferenza in figura ha il diametro di 10 cm e le corde AD e BC uguali al raggio.\nQual è il perimetro del quadrilatero ABCD?",
   spiegazione:"AB è il diametro: 10 cm. AD e BC sono uguali al raggio: 5 cm. I triangoli AOD, DOC e COB hanno tutti i lati uguali al raggio (sono equilateri), quindi anche DC = 5 cm. Perimetro: 10 + 5 + 5 + 5 = 25 cm."},
  {id:"cc-02", classe:"3ª", ambito:"Spazio e figure", capitolo:"Circonferenza e cerchio", tipo:"multipla", figura:GEO.c02,
   testo:"Il triangolo ABC è inscritto in una circonferenza di centro O, come in figura. Il triangolo ABC è un triangolo rettangolo? Scegli la risposta con la spiegazione giusta.",
   opzioni:["Sì, perché il lato AC è il più corto", "No, perché nessun lato è uguale a un altro", "Sì, perché il lato AB passa per il centro: è un diametro", "Non si può dire senza misurare gli angoli"], giusta:2,
   spiegazione:"AB passa per O, quindi è un diametro. Un triangolo inscritto con un lato sul diametro è sempre rettangolo: l'angolo retto è in C, il vertice opposto al diametro."},
  {id:"cc-03", classe:"3ª", ambito:"Spazio e figure", capitolo:"Circonferenza e cerchio", tipo:"multipla", figura:GEO.c03,
   testo:"Sapendo che O è il centro della circonferenza, quanto misura l'angolo in A?", opzioni:["30°", "45°", "60°", "20°"], giusta:2,
   spiegazione:"Il triangolo che ha il vertice in O è isoscele (due lati sono raggi): gli angoli alla base sono di 30°, quindi l'angolo al centro è 180° − 60° = 120°. L'angolo in A è alla circonferenza e insiste sullo stesso arco: è la metà, 60°."},
  {id:"cc-04", classe:"3ª", ambito:"Spazio e figure", capitolo:"Circonferenza e cerchio", tipo:"numero", figura:GEO.c04, giusta:4, unita:"cm",
   testo:"La circonferenza in figura ha il raggio di 4 cm. ABCD è un rettangolo. Qual è la lunghezza (in cm) del segmento AC?",
   spiegazione:"Le due diagonali di un rettangolo sono uguali: AC = BD. BD va dal centro B a un punto D della circonferenza, quindi è un raggio: AC = 4 cm."},
  {id:"cc-05", classe:"3ª", ambito:"Spazio e figure", capitolo:"Circonferenza e cerchio", tipo:"multipla", figura:GEO.c05,
   testo:"Dati due punti A e B sono stati tracciati, con lo stesso raggio maggiore della metà del segmento AB, due archi di circonferenza, uno con centro in A e uno con centro in B. È stato chiamato C uno dei punti di intersezione tra i due archi.\nSe l'angolo ACB misura 40°, quanto misura l'angolo ABC segnato?",
   opzioni:["50°", "60°", "70°", "140°"], giusta:2,
   spiegazione:"CA e CB sono raggi uguali, quindi il triangolo ABC è isoscele sulla base AB: gli angoli in A e in B sono uguali. (180° − 40°) : 2 = 70°."},
  {id:"cc-06", classe:"3ª", ambito:"Spazio e figure", capitolo:"Circonferenza e cerchio", tipo:"numero", figura:GEO.c06, giusta:10,
   testo:"Osserva la figura. Quanto misura la diagonale del rettangolo?",
   spiegazione:"Il raggio del quarto di cerchio è 5 + 5 = 10. L'altra diagonale del rettangolo va dal centro al vertice sull'arco: è un raggio. Le diagonali del rettangolo sono uguali, quindi misurano 10."},
  {id:"cc-07", classe:"3ª", ambito:"Spazio e figure", capitolo:"Circonferenza e cerchio", tipo:"multipla", figura:GEO.c07,
   testo:"Una circonferenza è suddivisa in quattro archi. Le lunghezze di tre di essi sono 3 m, 4 m e 6 m. Sull'arco di lunghezza 3 m insiste un angolo al centro di 45°.\nQuanti metri è lungo il quarto arco?",
   opzioni:["11", "9", "13", "3"], giusta:0,
   spiegazione:"45° è 1/8 dell'angolo giro, quindi tutta la circonferenza è 3 · 8 = 24 m. Il quarto arco è 24 − (3 + 4 + 6) = 11 m."},
  {id:"cc-08", classe:"3ª", ambito:"Spazio e figure", capitolo:"Circonferenza e cerchio", tipo:"multipla",
   testo:"Un cerchio ha l'area di 64π cm^2. Che cosa accade all'area di questo cerchio se si raddoppia il raggio?",
   opzioni:["L'area aumenta di 4 volte.", "L'area raddoppia.", "L'area si riduce alla metà.", "L'area rimane la stessa."], giusta:0,
   spiegazione:"L'area è π · r². Con il raggio doppio diventa π · (2r)² = 4 · π · r²: quattro volte tanto (da 64π a 256π cm²)."},
  {id:"cc-09", classe:"3ª", ambito:"Spazio e figure", capitolo:"Circonferenza e cerchio", tipo:"multipla",
   testo:"Se la ruota di una bicicletta percorre 2 m con un giro completo, quanto misura il raggio della ruota?",
   opzioni:["circa 0,6 m", "circa 0,3 m", "circa 1 m", "circa 0,8 m"], giusta:1,
   spiegazione:"In un giro la ruota percorre la sua circonferenza: 2πr = 2 m, quindi r = 2 : (2 · 3,14) ≈ 0,32 m."},
  {id:"cc-10", classe:"3ª", ambito:"Spazio e figure", capitolo:"Circonferenza e cerchio", tipo:"vf", figura:GEO.c10,
   testo:"Le città medievali avevano molto spesso pianta circolare: quella in figura ha le mura che si estendono per 8 kilometri.\nIndica quali affermazioni sono vere e quali false.",
   righe:[{t:"Non posso calcolare in nessun modo la lunghezza della strada che la attraversa da parte a parte.", v:false},
     {t:"Posso calcolare la lunghezza della strada che la attraversa da parte a parte, ma solo in modo approssimato.", v:true},
     {t:"Per calcolare la lunghezza della strada che la attraversa devo fare 8 : π.", v:true},
     {t:"Per calcolare la lunghezza della strada che la attraversa devo prima calcolare l'area del cerchio.", v:false}],
   spiegazione:"La strada che attraversa la città passando per il centro è un diametro. Le mura sono la circonferenza: d = 8 : π ≈ 2,5 km. È un valore approssimato perché π ha infinite cifre. L'area non serve."},
  {id:"cc-11", classe:"3ª", ambito:"Spazio e figure", capitolo:"Circonferenza e cerchio", tipo:"multipla", figura:GEO.c11,
   testo:"Il quadrilatero ABCD è inscritto nella circonferenza. Calcola la misura degli angoli γ e δ.",
   opzioni:["γ = 84°; δ = 100°", "γ = 100°; δ = 84°", "γ = 102°; δ = 86°", "γ = 86°; δ = 102°"], giusta:1,
   spiegazione:"In un quadrilatero inscritto gli angoli opposti sono supplementari (sommano 180°). γ è opposto ad α: 180° − 80° = 100°. δ è opposto a β: 180° − 96° = 84°."},
  {id:"cc-12", classe:"3ª", ambito:"Spazio e figure", capitolo:"Circonferenza e cerchio", tipo:"multipla", figura:GEO.c12,
   testo:"Nella figura il lato AC del triangolo ABC coincide con il diametro della circonferenza. Quale delle seguenti affermazioni è vera?",
   opzioni:["Il triangolo ABC è sempre rettangolo", "Il triangolo ABC non è mai rettangolo", "Il triangolo ABC può essere ottusangolo", "Con i dati a disposizione non si può dire nulla"], giusta:0,
   spiegazione:"Un angolo alla circonferenza che insiste su una semicirconferenza è sempre retto: ovunque si trovi B, l'angolo in B misura 90°."},
  {id:"cc-13", classe:"3ª", ambito:"Spazio e figure", capitolo:"Circonferenza e cerchio", tipo:"multipla",
   testo:"Quale delle seguenti figure non può essere inscritta in una circonferenza?",
   opzioni:["rombo con le due diagonali diverse", "rettangolo", "quadrato", "triangolo scaleno"], giusta:0,
   spiegazione:"Un quadrilatero si può inscrivere solo se gli angoli opposti sono supplementari. In un rombo (che non sia un quadrato) gli angoli opposti sono uguali ma non di 90°, quindi non sommano 180°. Ogni triangolo invece si può inscrivere."},
  {id:"cc-14", classe:"3ª", ambito:"Spazio e figure", capitolo:"Circonferenza e cerchio", tipo:"multipla", figura:GEO.c14,
   testo:"Quanto misura l'angolo AOD, sapendo che AOB = BEC = COD = 20°?", opzioni:["80°", "40°", "120°", "100°"], giusta:0,
   spiegazione:"BEC è un angolo alla circonferenza: l'angolo al centro BOC che insiste sullo stesso arco è il doppio, 40°. AOD = 20° + 40° + 20° = 80°."},
  {id:"cc-15", classe:"3ª", ambito:"Spazio e figure", capitolo:"Circonferenza e cerchio", tipo:"multipla", figura:GEO.c15,
   testo:"La figura ABCD è un rettangolo con inscritti due cerchi, che hanno entrambi un raggio di 5 cm. Qual è l'area del rettangolo?",
   opzioni:["50 cm^2", "60 cm^2", "100 cm^2", "200 cm^2"], giusta:3,
   spiegazione:"L'altezza è un diametro: 10 cm. La base contiene due diametri: 20 cm. Area: 20 · 10 = 200 cm²."},
  {id:"cc-16", classe:"3ª", ambito:"Spazio e figure", capitolo:"Circonferenza e cerchio", tipo:"multipla", figura:GEO.c16,
   testo:"Si consideri un arco di una circonferenza con centro P che taglia la retta in Q. Si traccia quindi un arco con lo stesso raggio e centro Q, che taglia il primo arco in R.\nQual è la misura dell'angolo PRQ?",
   opzioni:["30°", "45°", "60°", "75°"], giusta:2,
   spiegazione:"PQ, PR e QR sono tutti uguali al raggio usato: il triangolo PQR è equilatero, quindi ogni angolo misura 60°."},
  {id:"cc-17", classe:"3ª", ambito:"Spazio e figure", capitolo:"Circonferenza e cerchio", tipo:"multipla",
   testo:"In uno stagno a forma di cerchio che ha un raggio di 10 metri ci sono in media 2 rane per metro quadrato. Quante rane ci sono approssimativamente nello stagno?\nπ vale approssimativamente 3,14.",
   opzioni:["120", "300", "600", "2.400"], giusta:2,
   spiegazione:"Area dello stagno: 3,14 · 10² = 314 m². Rane: 314 · 2 = 628, cioè circa 600."},
  {id:"cc-18", classe:"3ª", ambito:"Numeri", capitolo:"Circonferenza e cerchio", tipo:"multipla",
   testo:"Metti in ordine dal più piccolo al più grande i numeri π; √16; 3,60; 335/100.",
   opzioni:["π < 335/100 < 3,60 < √16", "335/100 < π < 3,60 < √16", "π < 3,60 < 335/100 < √16", "√16 < π < 335/100 < 3,60"], giusta:0,
   spiegazione:"π ≈ 3,14; 335/100 = 3,35; 3,60; √16 = 4. Sulla retta tra 3 e 4: π è poco dopo il 3, 3,35 a un terzo, 3,60 poco dopo la metà e √16 è proprio il 4."},
  {id:"cc-19", classe:"3ª", ambito:"Spazio e figure", capitolo:"Circonferenza e cerchio", tipo:"multipla", figura:GEO.c19,
   testo:"Osserva la figura. AB è un cateto di un triangolo rettangolo inscritto nella circonferenza di centro O. Come trovi il terzo vertice del triangolo?",
   opzioni:["Il terzo vertice è il punto dell'arco AB a metà strada tra A e B", "Traccio il diametro che parte da A (oppure da B): il terzo vertice è l'altro estremo del diametro", "Il terzo vertice è il centro O", "Traccio la perpendicolare ad AB nel suo punto medio: il terzo vertice è dove incontra il centro"], giusta:1,
   spiegazione:"In un triangolo rettangolo inscritto l'ipotenusa è un diametro. AB è un cateto, quindi l'ipotenusa parte da A (o da B) e passa per O: il terzo vertice è il punto diametralmente opposto."},
  {id:"cc-20", classe:"3ª", ambito:"Spazio e figure", capitolo:"Circonferenza e cerchio", tipo:"numero", figura:GEO.c20, giusta:671, tolleranza:2, unita:"cm",
   testo:"La figura rappresenta lo schema di una pista formata da:\n• due archi di circonferenza di raggio 50 cm;\n• due tratti rettilinei di 100 cm ciascuno, perpendicolari tra loro nel punto medio.\nQual è la lunghezza della pista? (Usa π ≈ 3,14 e scrivi il risultato approssimato all'unità.)",
   spiegazione:"I tratti dritti formano un angolo retto, quindi ogni arco è 3/4 di circonferenza: 3/4 · 2 · 3,14 · 50 = 235,5 cm. Due archi: 471 cm. Più i tratti dritti: 471 + 200 = 671 cm circa."},
  {id:"cc-21", classe:"3ª", ambito:"Spazio e figure", capitolo:"Circonferenza e cerchio", tipo:"multipla", figura:GEO.c21,
   testo:"AC è il diametro di una circonferenza di centro O. Nel triangolo AOB l'angolo BAO è uguale all'angolo OBA. Immagina di muovere il punto B sulla circonferenza: gli angoli BAO e OBA sono ancora uguali tra loro?",
   opzioni:["No, perché muovendo B cambiano gli angoli", "Sì, perché l'angolo AOB resta sempre lo stesso", "No, sono uguali solo quando B è nel punto più alto", "Sì, perché OA e OB sono raggi: il triangolo AOB resta sempre isoscele"], giusta:3,
   spiegazione:"Dovunque sia B, OA e OB sono due raggi e quindi sono uguali: il triangolo AOB è isoscele e gli angoli alla base BAO e OBA sono uguali (cambiano tutti e due insieme)."},
  {id:"cc-22", classe:"3ª", ambito:"Spazio e figure", capitolo:"Circonferenza e cerchio", tipo:"vf", figura:GEO.c22,
   testo:"La figura è lo schema di un famoso disegno di Leonardo da Vinci in cui un uomo è inserito in un quadrato e in un cerchio di centro O.\nIndica se ciascuna delle seguenti affermazioni è vera (V) o falsa (F).",
   righe:[{t:"La massima apertura AB delle braccia è uguale al diametro del cerchio", v:false}, {t:"L'altezza dell'uomo raffigurato è uguale al lato del quadrato", v:true},
     {t:"La lunghezza CD è uguale alla lunghezza del raggio della circonferenza", v:false}, {t:"Nella figura, il quadrato è inscritto nel cerchio", v:false}],
   spiegazione:"AB è lungo quanto il lato del quadrato, che è più corto del diametro. L'uomo va dai piedi alla testa: è alto quanto il lato del quadrato. C non è il centro del cerchio (il centro è O), quindi CD non è un raggio. I vertici del quadrato escono dal cerchio: non è inscritto."},
  {id:"cc-23", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Circonferenza e cerchio", tipo:"numero", giusta:15, unita:"cm",
   testo:"Il disegno di Leonardo da Vinci rappresenta le proporzioni ideali del corpo umano. Secondo questo modello:\n• lunghezza testa = 1/8 dell'altezza\n• lunghezza mano = 1/10 dell'altezza\n• lunghezza piede = 1/7 dell'altezza\nLucia è alta 150 cm. Secondo il modello di Leonardo, quale dovrebbe essere la lunghezza della sua mano?",
   spiegazione:"La mano è 1/10 dell'altezza: 150 : 10 = 15 cm."},
  {id:"cc-24", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Circonferenza e cerchio", tipo:"numero", giusta:168, unita:"cm",
   testo:"Secondo il modello di Leonardo da Vinci la lunghezza del piede è 1/7 dell'altezza. Quanto dovrebbe essere alta una persona che ha il piede lungo 24 cm?",
   spiegazione:"Se il piede è 1/7 dell'altezza, l'altezza è 7 volte il piede: 24 · 7 = 168 cm."},
  /* ===== Sviluppi piani e viste · 3ª media (quesiti adattati dalle prove INVALSI) ===== */
  {id:"sv-01", classe:"3ª", ambito:"Spazio e figure", capitolo:"Sviluppi piani e viste", tipo:"multipla", figura:SOL.s01,
   testo:"La figura rappresenta un cubo ed M è il punto medio dello spigolo. Quale dei seguenti sviluppi piani corrisponde al cubo disegnato?", opzioni:["A", "B", "C", "D"], giusta:0,
   spiegazione:"Nel cubo il segmento va dalla faccia davanti alla faccia sopra passando per M, il punto medio dello spigolo che le unisce: nello sviluppo le due facce devono toccarsi proprio lungo quello spigolo. In B e in D il secondo tratto è su una faccia attaccata di fianco, quindi non combacia. C non è uno sviluppo del cubo: le due facce sopra si sovrappongono e manca il fondo."},
  {id:"sv-02", classe:"3ª", ambito:"Spazio e figure", capitolo:"Sviluppi piani e viste", tipo:"vf",
   testo:"Una scatola a forma di parallelepipedo ha quattro facce rettangolari uguali di dimensioni 6 cm e 10 cm.\nIndica se ciascuna delle seguenti affermazioni è vera (V) o falsa (F).",
   righe:[{t:"Le altre due facce possono essere due quadrati di 6 cm × 6 cm", v:true}, {t:"Le altre due facce possono essere un quadrato di 6 cm × 6 cm e un rettangolo di 6 cm × 10 cm", v:false},
     {t:"Le altre due facce possono essere un quadrato di 10 cm × 10 cm e un rettangolo di 6 cm × 10 cm", v:false}, {t:"Le altre due facce possono essere due quadrati di 10 cm × 10 cm", v:true}],
   spiegazione:"Le facce di un parallelepipedo sono uguali a due a due e opposte. Se quattro facce sono 6 × 10, le due che restano sono uguali tra loro: la scatola può essere 6 × 6 × 10 (basi quadrate di 6 cm) oppure 10 × 10 × 6 (basi quadrate di 10 cm). Un quadrato e un rettangolo insieme sono impossibili."},
  {id:"sv-03", classe:"3ª", ambito:"Spazio e figure", capitolo:"Sviluppi piani e viste", tipo:"vf", figura:SOL.s03,
   testo:"La piramide disegnata è formata da 4 triangoli equilateri uguali fra loro e da una base quadrata. Per ciascun disegno indica se è uno sviluppo della piramide (V) oppure no (F).",
   righe:[{t:"Il disegno 1 è uno sviluppo della piramide", v:true}, {t:"Il disegno 2 è uno sviluppo della piramide", v:false}, {t:"Il disegno 3 è uno sviluppo della piramide", v:true}],
   spiegazione:"Disegno 1: un triangolo su ogni lato del quadrato, si chiude. Disegno 3: un triangolo sopra, uno sotto e i due di fianco attaccati al triangolo di sotto: chiudendo, vanno sui lati sinistro e destro. Disegno 2: i due triangoli in più sono tutti e due a sinistra, quindi si sovrappongono sul lato sinistro e il lato destro resta aperto."},
  {id:"sv-08", classe:"3ª", ambito:"Spazio e figure", capitolo:"Sviluppi piani e viste", tipo:"multipla", figura:SOL.s08,
   testo:"Quale dei seguenti sviluppi piani forma un cubo quando viene piegato?", opzioni:["A", "B", "C", "D"], giusta:2,
   spiegazione:"Prova a piegare: in C la colonna di tre quadrati fa da fronte, fondo e retro, i due quadrati ai lati della riga diventano le pareti di sinistra e di destra e l'ultimo chiude il coperchio. Negli altri due quadrati finiscono sulla stessa faccia e una faccia resta aperta."},
  {id:"sv-09", classe:"3ª", ambito:"Spazio e figure", capitolo:"Sviluppi piani e viste", tipo:"multipla", figura:SOL.s09,
   testo:"Quale sviluppo corrisponde al parallelepipedo disegnato in figura?", opzioni:["d)", "c)", "b)", "a)"], giusta:1,
   spiegazione:"Il parallelepipedo ha 6 facce: 2 basi quadrate e 4 rettangoli uguali. a) e d) hanno 7 facce. b) ha il numero giusto di facce ma, piegandolo, due rettangoli vanno sulla stessa faccia. c) si chiude perfettamente."},
  {id:"sv-11", classe:"3ª", ambito:"Spazio e figure", capitolo:"Sviluppi piani e viste", tipo:"multipla", figura:SOL.s11,
   testo:"Uno solo dei cinque disegni rappresenta lo sviluppo di un parallelepipedo. Quale?", opzioni:["A", "B", "C", "D", "E"], giusta:3,
   spiegazione:"Le facce di un parallelepipedo sono uguali a due a due. Contando i quadretti: A ha una sola faccia 3 × 5; B ed E hanno tre facce uguali. C ha le facce giuste, ma piegandolo due facce si sovrappongono. D ha due facce 4 × 2, due 3 × 2 e due 3 × 4 e si chiude: è lo sviluppo di un parallelepipedo 2 × 3 × 4."},
  {id:"sv-14", classe:"3ª", ambito:"Spazio e figure", capitolo:"Sviluppi piani e viste", tipo:"multipla", figura:SOL.s14,
   testo:"Giovanni osserva da diversi punti di vista la struttura raffigurata: una scatola con sopra, al centro, una piramide. Quali delle figure numerate possono essere rappresentazioni di ciò che vede?",
   opzioni:["La 1 e la 5.", "La 3 e la 6.", "La 2 e la 4.", "La 2 e la 6."], giusta:3,
   spiegazione:"La piramide è al centro della scatola. Dall'alto si vede il quadrato della sua base al centro del rettangolo, con le diagonali degli spigoli (figura 2). Di lato si vede un triangolo al centro, più stretto della scatola (figura 6)."},
  {id:"sv-15", classe:"3ª", ambito:"Spazio e figure", capitolo:"Sviluppi piani e viste", tipo:"multipla", figura:SOL.s15,
   testo:"Antonella osserva la porta girevole di vetro dell'Hotel Landi, su cui sono impresse le lettere HL. Una persona entra spingendo la porta, che ruota di circa 180°. Antonella vede ancora, in trasparenza, le lettere. Quale immagine vede?",
   opzioni:["Immagine A", "Immagine B", "Immagine C", "Immagine D"], giusta:2,
   spiegazione:"La porta gira di mezzo giro attorno al suo asse verticale: Antonella ora guarda le lettere dal retro del vetro, quindi le vede allo specchio. L'ordine si inverte (prima la L, poi la H) e la L ha il piede verso sinistra; nulla si capovolge in alto o in basso."},
  {id:"sv-16", classe:"3ª", ambito:"Spazio e figure", capitolo:"Sviluppi piani e viste", tipo:"multipla", figura:SOL.s16,
   testo:"La figura è una rappresentazione semplificata delle linee di livello di una montagna: ogni linea unisce i punti alla stessa altitudine. Il punto A è a 1000 metri e la vetta S a 1600 metri. Un escursionista va da A a S seguendo il segmento AS.\nTra i tratti AB, BC, CD, DE, qual è il più ripido?",
   opzioni:["AB", "BC", "CD", "DE"], giusta:2,
   spiegazione:"In ogni tratto si sale di 100 metri (da una linea alla successiva). Il tratto più ripido è quello in cui si sale di 100 metri nella distanza più breve, cioè dove le linee sono più vicine: CD."},
  {id:"sv-17", classe:"3ª", ambito:"Spazio e figure", capitolo:"Sviluppi piani e viste", tipo:"multipla", figura:SOL.s17,
   testo:"Un alunno, osservando dal suo banco l'armadio dell'aula, lo ha disegnato come lo vede, cioè in prospettiva. Indica la lettera che corrisponde alla posizione dell'alunno rispetto all'armadio.",
   opzioni:["A", "B", "C", "D"], giusta:0,
   spiegazione:"Nello schizzo si vedono il davanti dell'armadio (la faccia larga) e, a sinistra, il fianco sinistro (la faccia stretta). Per vedere il fianco sinistro bisogna stare davanti all'armadio ma spostati verso sinistra: il punto A. Da B si vede solo il davanti, da C il fianco destro, da D quasi solo il fianco destro."},
  /* ===== Solidi · 3ª media (quesiti adattati dalle prove INVALSI) ===== */
  {id:"so-01", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"multipla", figura:VOL.v01,
   testo:"In figura è rappresentato un solido ottenuto da un cubo grande dal quale è stato tolto un cubo più piccolo. Quale espressione permette di calcolare il volume del solido ottenuto?",
   opzioni:["6a^2 − 3b^2", "3a^2 − 3b^2", "(a − b)^3", "a^3 − b^3"], giusta:3,
   spiegazione:"Il volume del cubo grande è a³; togliendo il cubetto si toglie il suo volume b³. Resta a³ − b³. Attenzione: (a − b)³ è il volume di un cubo di spigolo a − b, un'altra cosa."},
  {id:"so-02", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"multipla",
   testo:"Per scavare le gallerie della metropolitana si usa una grande macchina cilindrica. La galleria che scava ha un diametro di 6,80 m. Oggi la macchina ha scavato un tratto lungo 10 metri.\nIl volume di terra che è stato rimosso è…",
   opzioni:["circa 70 m^3", "circa 120 m^3", "circa 360 m^3", "circa 470 m^3"], giusta:2,
   spiegazione:"Il tratto scavato è un cilindro: raggio 3,40 m, altezza 10 m. V = 3,14 · 3,4² · 10 ≈ 363 m³, cioè circa 360 m³."},
  {id:"so-03", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"numero", giusta:450000, unita:"kg",
   testo:"Ieri la macchina per scavare le gallerie ha spostato circa 250 m^3 di terra. La densità della terra è circa 1800 kg/m^3. Quanto pesa la terra spostata ieri?",
   spiegazione:"Peso = volume · densità = 250 · 1800 = 450 000 kg (450 tonnellate)."},
  {id:"so-04", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"multipla",
   testo:"Vuoi costruire un portapenne di forma cilindrica, di volume 192π cm^3. Se il diametro di base misura 8 cm, quanto sarà alto il portapenne?", opzioni:["3 cm", "6 cm", "9 cm", "12 cm"], giusta:3,
   spiegazione:"Il raggio è 4 cm, l'area di base è π · 4² = 16π cm². Altezza = volume : area di base = 192π : 16π = 12 cm."},
  {id:"so-05", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"multipla",
   testo:"Un cono ha il diametro di base di 12 cm e l'altezza di 6 cm. Il volume del cono è…", opzioni:["24 cm^3", "24π cm^3", "72 cm^3", "72π cm^3"], giusta:3,
   spiegazione:"Il raggio è la metà del diametro: 6 cm. V = (π · r² · h) : 3 = (π · 36 · 6) : 3 = 216π : 3 = 72π cm³."},
  {id:"so-06", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"multipla", figura:VOL.v05,
   testo:"Un rullo cilindrico con raggio di base 10 cm e lunghezza 120 cm serve a compattare la ghiaia di una stradina. Dopo 10 giri del rullo, sempre nella stessa direzione e senza tornare indietro, quanta superficie della stradina è stata schiacciata?",
   opzioni:["7,5 m^2 circa", "6,28 m^2 circa", "15 m^2 circa", "12 m^2 circa"], giusta:0,
   spiegazione:"A ogni giro il rullo schiaccia una striscia grande quanto la sua superficie laterale: 2 · 3,14 · 0,1 m · 1,2 m ≈ 0,754 m². In 10 giri: circa 7,5 m²."},
  {id:"so-07", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"completa", figura:VOL.v06, giuste:["1", "6", "8"],
   testo:"La superficie del cubo di legno in figura è stata tutta verniciata. Poi il cubo viene segato lungo le linee tratteggiate. Completa: quanti cubetti hanno…\n0 facce verniciate: ___\n1 faccia verniciata: ___\n2 facce verniciate: 12\n3 facce verniciate: ___",
   spiegazione:"Il cubo è diviso in 3 × 3 × 3 = 27 cubetti. 3 facce: gli 8 cubetti degli angoli. 2 facce: i 12 in mezzo agli spigoli. 1 faccia: quello al centro di ogni faccia, cioè 6. 0 facce: quello nascosto al centro, 1. Controllo: 8 + 12 + 6 + 1 = 27."},
  {id:"so-08", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"multipla",
   testo:"Un barattolo di pelati da 0,4 kg è alto 11 cm e ha la base di 6 cm di diametro. Qual è il volume del barattolo?", opzioni:["circa 100 cm^3", "circa 200 cm^3", "circa 300 cm^3", "circa 400 cm^3"], giusta:2,
   spiegazione:"Raggio 3 cm: V = 3,14 · 3² · 11 ≈ 311 cm³, circa 300 cm³. Il peso di 0,4 kg non serve: è un dato in più."},
  {id:"so-09", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"multipla", figura:VOL.v08,
   testo:"Da un cartoncino si ritaglia un quadrato di lato 10 cm. Da ogni angolo si toglie un quadratino di lato 1 cm, poi si ripiegano le strisce laterali per costruire una scatola. Qual è la capacità della scatola?",
   opzioni:["64 cm^3", "90 cm^2", "96 cm^2", "100 cm^3"], giusta:0,
   spiegazione:"Il fondo della scatola è un quadrato di 10 − 1 − 1 = 8 cm di lato; l'altezza è 1 cm. Capacità: 8 · 8 · 1 = 64 cm³. Le risposte in cm² non possono essere un volume."},
  {id:"so-10", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"multipla",
   testo:"Qual è il rapporto tra il volume di un cubo di spigolo a e il volume di un cubo di spigolo 2a?", opzioni:["1/2", "1/8", "2", "1/4"], giusta:1,
   spiegazione:"a³ : (2a)³ = a³ : 8a³ = 1/8. Raddoppiando lo spigolo, il volume diventa 8 volte più grande."},
  {id:"so-11", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"multipla",
   testo:"Qual è il numero massimo di cubi da 2 cm di lato che entrano in un cubo di 6 cm di lato?", opzioni:["3 cubi", "12 cubi", "27 cubi", "9 cubi"], giusta:2,
   spiegazione:"Su ogni spigolo ci stanno 6 : 2 = 3 cubetti: in tutto 3 · 3 · 3 = 27. Oppure: 216 cm³ : 8 cm³ = 27."},
  {id:"so-12", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"multipla",
   testo:"Se lo spigolo di un cubo è lungo 1 cm, puoi affermare che…",
   opzioni:["il volume e l'area laterale sono confrontabili.", "l'area totale è i 2/3 dell'area laterale.", "l'area totale è quattro volte l'area di base.", "l'area di base è 1/6 dell'area totale."], giusta:3,
   spiegazione:"Area di base 1 cm², area laterale 4 cm², area totale 6 cm²: la base è 1/6 del totale. Volume e area sono grandezze diverse (cm³ e cm²): non si possono confrontare."},
  {id:"so-13", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"multipla",
   testo:"1500 cm^3 può essere il volume di…", opzioni:["una penna stilografica.", "una bottiglia d'acqua.", "una valigia da aereo.", "un CD-ROM."], giusta:1,
   spiegazione:"1000 cm³ = 1 litro, quindi 1500 cm³ = 1,5 litri: proprio una bottiglia d'acqua."},
  {id:"so-14", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"multipla",
   testo:"Un cubo e una piramide a base quadrata sono equivalenti (hanno lo stesso volume) e le loro basi hanno la stessa area. Se ne deduce che…",
   opzioni:["il cubo e la piramide hanno la stessa altezza", "l'altezza del cubo è il triplo di quella della piramide", "l'altezza della piramide è il triplo di quella del cubo", "non è possibile stabilire le altezze con i dati a disposizione"], giusta:2,
   spiegazione:"Volume del cubo = B · h; volume della piramide = B · h' : 3. Se sono uguali con la stessa base, h' : 3 = h, cioè h' = 3h: la piramide è alta il triplo."},
  {id:"so-15", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"multipla", figura:VOL.v14,
   testo:"Il solido in figura è il risultato di una rotazione…",
   opzioni:["di un trapezio rettangolo intorno alla base maggiore", "di un parallelogramma attorno alla base", "di un triangolo rettangolo attorno all'ipotenusa", "di un trapezio rettangolo intorno alla base minore"], giusta:1,
   spiegazione:"Taglia il solido a metà lungo l'asse: si vede un parallelogramma con un lato sull'asse. Il lato opposto, girando, forma il cilindro; i due lati obliqui (paralleli) formano il cono sotto e l'incavo a cono sopra."},
  {id:"so-16", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"multipla",
   testo:"Un prisma retto a base triangolare ha l'area di base di 15 cm^2 e l'altezza di 12 cm. Il suo volume è…", opzioni:["180 cm^3", "90 cm^3", "60 cm^3", "24 cm^3"], giusta:0,
   spiegazione:"Il volume di un prisma è area di base · altezza: 15 · 12 = 180 cm³ (non si divide per 2 né per 3)."},
  {id:"so-17", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"multipla", figura:VOL.v17,
   testo:"Tutti i mattoncini sono della stessa grandezza. Quale blocco di mattoncini ha un volume diverso dagli altri?", opzioni:["A", "B", "C", "D"], giusta:0,
   spiegazione:"Conta i mattoncini: A = 2 · 2 · 2 = 8; B = 3 · 4 · 1 = 12; C = 6 · 1 · 2 = 12; D = 3 · 2 · 2 = 12. A è il solo diverso."},
  {id:"so-18", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"multipla",
   testo:"Delle arance vengono imballate nelle cassette. Il diametro medio delle arance è 6 cm e le cassette sono lunghe 60 cm, larghe 36 cm e profonde 24 cm. Qual è la MIGLIORE approssimazione del numero di arance in una cassetta?",
   opzioni:["30", "240", "360", "1.920"], giusta:1,
   spiegazione:"Ogni arancia occupa circa un cubetto di 6 cm. In lunghezza ne stanno 60 : 6 = 10, in larghezza 36 : 6 = 6, in profondità 24 : 6 = 4: 10 · 6 · 4 = 240."},
  {id:"so-19", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"multipla", figura:VOL.v19,
   testo:"Quale delle figure A, B, C, D potrebbe essere piegata per costruire un solido uguale al prisma a base triangolare disegnato in alto a destra?", opzioni:["A", "B", "C", "D"], giusta:3,
   spiegazione:"Servono 3 rettangoli (le facce laterali) e 2 triangoli (le basi), uno per parte. In D i triangoli sono alle due estremità opposte. In B sono dalla stessa parte; C ha tre triangoli; in A i due rettangoli in più finiscono sulla stessa faccia."},
  {id:"so-20", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"numero", figura:VOL.v20, giusta:30, unita:"cm^3",
   testo:"Una scatola a forma di parallelepipedo viene costruita piegando la figura. Qual è il volume della scatola?",
   spiegazione:"Piegando, la scatola ha base 5 cm × 3 cm e altezza 2 cm: V = 5 · 3 · 2 = 30 cm³."},
  {id:"so-21", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Solidi", tipo:"multipla", figura:VOL.v21,
   testo:"La colonna di liquido nella siringa è lunga h e il volume del liquido è V. Quale formula permette di calcolare l'area A della sezione della siringa conoscendo h e V?",
   opzioni:["A = V : h", "A = V · h", "A = h : V", "A = V − h"], giusta:0,
   spiegazione:"La colonna di liquido è un cilindro: V = A · h. Per trovare A si divide il volume per la lunghezza: A = V : h."},
  {id:"so-22", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Solidi", tipo:"multipla", figura:VOL.v21,
   testo:"Lo stesso volume V di liquido viene messo in una seconda siringa e la lunghezza della colonna di liquido diventa il doppio. L'area della sezione di questa siringa, rispetto alla prima, è…",
   opzioni:["il doppio", "un quarto", "la metà", "il quadruplo"], giusta:2,
   spiegazione:"A = V : h. Con lo stesso volume e h doppia, A diventa la metà: area della sezione e lunghezza della colonna sono inversamente proporzionali."},
  {id:"so-23", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"multipla", figura:VOL.v22,
   testo:"Si versa 1 litro di acqua in ognuno dei contenitori rappresentati. In quale contenitore l'acqua raggiungerà il livello più alto?",
   opzioni:["Nel contenitore A", "Nel contenitore B", "Nel contenitore C", "Nel contenitore D"], giusta:0,
   spiegazione:"Lo stesso volume sale di più dove la base è più piccola. Basi: A 20 · 10 = 200 cm², B 15 · 15 = 225 cm², C 20 · 20 = 400 cm², D 3,14 · 10² ≈ 314 cm². La più piccola è A: 1000 cm³ : 200 cm² = 5 cm."},
  {id:"so-24", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Solidi", tipo:"multipla",
   testo:"Il volume del parallelepipedo rettangolo si trova con la formula V = a · b · c, dove a, b e c sono le misure degli spigoli. Lo spigolo c di un parallelepipedo misura 5 cm e il volume è 45 cm^3. Quale formula esprime la relazione tra le misure degli spigoli a e b?",
   opzioni:["a + b = 9", "a · b = 9", "a + 9 = b", "a · 9 = b"], giusta:1,
   spiegazione:"45 = a · b · 5, quindi a · b = 45 : 5 = 9."},
  {id:"so-25", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"multipla", figura:VOL.v24,
   testo:"Per tenere aperte le porte si usano dei cunei di legno come quello in figura. Lo spigolo a è perpendicolare allo spigolo b e allo spigolo d. Due cunei uguali vengono incollati in modo da formare un parallelepipedo rettangolo. Quali sono le dimensioni del parallelepipedo?",
   opzioni:["12 cm; 10 cm; 5 cm", "13 cm; 12 cm; 5 cm", "26 cm; 24 cm; 10 cm", "24 cm; 20 cm; 10 cm"], giusta:0,
   spiegazione:"Il fianco del cuneo è un triangolo rettangolo con ipotenusa c = 13 cm e cateto b = 12 cm: l'altro cateto è a = √(13² − 12²) = √25 = 5 cm. Due cunei uniti lungo la faccia inclinata formano un parallelepipedo 12 × 10 × 5 cm."},
  {id:"so-26", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"numero", figura:VOL.v24, giusta:130, unita:"cm^2",
   testo:"Qual è l'area della superficie inclinata del cuneo in figura?",
   spiegazione:"La superficie inclinata è un rettangolo con lati c = 13 cm e d = 10 cm: 13 · 10 = 130 cm²."},
  {id:"so-27", classe:"3ª", ambito:"Spazio e figure", capitolo:"Solidi", tipo:"multipla", figura:VOL.v25,
   testo:"Per formare il parallelepipedo in figura si incollano tra loro tre cubi uguali di spigolo a. Qual è la superficie totale del parallelepipedo così ottenuto?", opzioni:["6a^2", "7a^2", "14a^2", "18a^2"], giusta:2,
   spiegazione:"Tre cubi separati hanno 3 · 6 = 18 facce. Incollandoli, 4 facce restano nascoste (2 per ogni incollatura): 18 − 4 = 14 facce, cioè 14a²."},
  /* ===== Equazioni e relazioni · 3ª media (quesiti adattati dalle prove INVALSI) ===== */
  {id:"er-01", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Se x è un numero compreso tra 6 e 9, allora il numero (x + 5) fra quali numeri è compreso?", opzioni:["1 e 4", "10 e 13", "11 e 14", "30 e 45"], giusta:2,
   spiegazione:"Si aggiunge 5 a entrambi gli estremi: 6 + 5 = 11 e 9 + 5 = 14."},
  {id:"er-02", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Qual è il valore di x che soddisfa l'equazione 3(2x − 1) + 2x = 21?", opzioni:["−3", "−11/4", "11/4", "3"], giusta:3,
   spiegazione:"6x − 3 + 2x = 21 → 8x = 24 → x = 3. Prova: 3 · (6 − 1) + 6 = 15 + 6 = 21."},
  {id:"er-03", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"n è un numero. Quando n è moltiplicato per 7 e aumentato di 6, si ottiene 41. Quale equazione rappresenta questa relazione?", opzioni:["7n + 6 = 41", "7n − 6 = 41", "7n · 6 = 41", "7(n + 6) = 41"], giusta:0,
   spiegazione:"Prima si moltiplica n per 7 (7n), poi si aggiunge 6: 7n + 6 = 41."},
  {id:"er-04", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Un numero m aumentato di 10 e moltiplicato per 3 dà 121. Quale equazione rappresenta questa relazione?", opzioni:["3(m + 10) = 121", "m + 10 · 3 = 121", "3m + 10 = 121", "m + 30 = 121"], giusta:0,
   spiegazione:"Prima si fa m + 10, poi si moltiplica tutto per 3: servono le parentesi, 3(m + 10) = 121."},
  {id:"er-05", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla", figura:REL.r05,
   testo:"Quale formula esprime il perimetro p del triangolo isoscele in figura in funzione di a?", opzioni:["p = a + 3", "p = 3a", "p = 2a + 3", "p = 2(a + 3)"], giusta:2,
   spiegazione:"Il triangolo ha due lati uguali lunghi a e la base lunga 3: p = a + a + 3 = 2a + 3."},
  {id:"er-06", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Nel risolvere l'equazione della riga 1 è stato commesso un errore.\n(1)  −10x − 2 + 4x − 4 = 0\n(2)  −10x + 4x = 2 + 4\n(3)  6x = 6\n(4)  x = 6/6\n(5)  x = 1\nIn quale passaggio è stato commesso l'errore?",
   opzioni:["Nel passaggio dalla riga 1 alla riga 2.", "Nel passaggio dalla riga 2 alla riga 3.", "Nel passaggio dalla riga 3 alla riga 4.", "Nel passaggio dalla riga 4 alla riga 5."], giusta:1,
   spiegazione:"−10x + 4x fa −6x, non 6x: la riga 3 doveva essere −6x = 6, e quindi x = −1."},
  {id:"er-07", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Ogni settimana Giorgio dedica allo studio (St) 5 ore in più rispetto alle ore dedicate allo sport (Sp). Quale espressione indica il numero di ore che Giorgio dedica allo studio?", opzioni:["St = 5 − Sp", "Sp = 5 − St", "St = Sp + 5", "Sp = St + 5"], giusta:2,
   spiegazione:"Le ore di studio sono quelle di sport più 5: St = Sp + 5."},
  {id:"er-08", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Quale equazione ha la stessa soluzione dell'equazione 2x − 6 = x − 8?", opzioni:["4(x − 2) = 3x − 10", "4x + 8 = 2x + 10", "7x + 12 = 6x + 14", "2(x − 6) = 2(x − 4)"], giusta:0,
   spiegazione:"2x − 6 = x − 8 ha soluzione x = −2. Solo la prima ha la stessa: 4x − 8 = 3x − 10 → x = −2. Le altre danno x = 1, x = 2 e nessuna soluzione."},
  {id:"er-09", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Nel risolvere l'equazione non è stato scritto il secondo passaggio.\nI.  5x + 3(12 − x) = 8x − 20 + x\nII.  …\nIII.  5x − 3x − 8x − x = −36 − 20\nIV.  −7x = −56\nV.  x = +8\nQuale equazione è il secondo passaggio?",
   opzioni:["8x + 12 − x = 8x − 20 + x", "5x + 36 − 3x = 8x − 20 + x", "5x + 36 − x = 8x − 20 + x", "4x + 36 = 8x − 20 + x"], giusta:1,
   spiegazione:"Il secondo passaggio toglie la parentesi: 3 · (12 − x) = 36 − 3x. Si ottiene 5x + 36 − 3x = 8x − 20 + x."},
  {id:"er-10", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Se a = 2 e b = −3, qual è il valore dell'espressione 2a − 3b^2?", opzioni:["−5", "+31", "−14", "−23"], giusta:3,
   spiegazione:"b² = (−3)² = 9. Quindi 2 · 2 − 3 · 9 = 4 − 27 = −23. Prima la potenza, poi la moltiplicazione."},
  {id:"er-11", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Il triplo del prodotto tra il quadrato di 3x^3 e l'opposto di y è…", opzioni:["−27x⁶y", "27x⁶y", "−27x⁶y³", "−27x⁹y"], giusta:0,
   spiegazione:"(3x³)² = 9x⁶; per l'opposto di y: 9x⁶ · (−y) = −9x⁶y; il triplo: −27x⁶y."},
  {id:"er-12", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Il prodotto tra il quadrato del doppio di x e l'opposto della metà di y è…", opzioni:["xy^2", "2x^2y", "(1/2)x⁴y^2", "−2x^2y"], giusta:3,
   spiegazione:"(2x)² = 4x²; l'opposto della metà di y è −y/2. 4x² · (−y/2) = −2x²y."},
  {id:"er-13", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"La differenza fra 157 e il triplo di un numero è 31. Chiamato x il numero, quale equazione permette di risolvere il problema?", opzioni:["157 − 3x = 31", "3x − 31 = 157", "31 − 3x = 157", "3x − 157 = 31"], giusta:0,
   spiegazione:"«La differenza fra 157 e il triplo di x»: si parte da 157 e si toglie 3x. 157 − 3x = 31."},
  {id:"er-14", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Quale dei seguenti prodotti dà il trinomio x^2 + 3x − 4?", opzioni:["(x − 4)(x + 1)", "(x − 3)(x + 1)", "(x + 4)(x − 1)", "(x − 2)(x + 5)"], giusta:2,
   spiegazione:"(x + 4)(x − 1) = x² − x + 4x − 4 = x² + 3x − 4. Cerca due numeri con prodotto −4 e somma +3: +4 e −1."},
  {id:"er-15", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Quale delle seguenti equazioni non ha soluzioni (tra i numeri reali)?", opzioni:["x^2 + 1 = 0", "x^2 − 4 = 0", "x^2 = 9", "x^2 − 3 = 0"], giusta:0,
   spiegazione:"x² + 1 = 0 vuol dire x² = −1, ma il quadrato di un numero non è mai negativo. Le altre hanno soluzioni: ±2, ±3, ±√3."},
  {id:"er-16", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Se l = 4 quando k = 6 e m = 24, quale delle seguenti espressioni è vera?", opzioni:["l = m/k", "l = k/m", "l = km", "l = k + m", "l = m − k"], giusta:0,
   spiegazione:"Prova i valori: m/k = 24/6 = 4. Le altre danno 0,25; 144; 30; 18."},
  {id:"er-17", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Simone vuole trovare tre numeri pari consecutivi la cui somma sia 84. Scrive l'equazione x + (x + 2) + (x + 4) = 84. Che cosa rappresenta x?",
   opzioni:["Il minore dei tre numeri pari.", "Il numero pari intermedio.", "Il maggiore dei tre numeri pari.", "La media dei tre numeri pari."], giusta:0,
   spiegazione:"Gli altri due numeri sono x + 2 e x + 4, entrambi più grandi di x: x è il più piccolo (26, poi 28 e 30)."},
  {id:"er-18", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Carla spende x euro per acquistare 3 bottiglie di succo di frutta. Qual è il prezzo in euro di una bottiglia?", opzioni:["x/3", "3/x", "3 + x", "3x"], giusta:0,
   spiegazione:"La spesa totale si divide per il numero di bottiglie: x : 3."},
  {id:"er-19", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Se y = 3x + 2, quale espressione esprime x in funzione di y?", opzioni:["x = (y − 2)/3", "x = (y + 2)/3", "x = y/3 − 2", "x = y/3 + 2"], giusta:0,
   spiegazione:"Si toglie 2 da tutte e due le parti: y − 2 = 3x. Poi si divide per 3: x = (y − 2)/3."},
  {id:"er-20", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"In un mercato 7 arance e 4 limoni costano 43 euro, mentre 11 arance e 12 limoni costano 79 euro. Chiamato x il costo di un'arancia e y il costo di un limone, quali due equazioni puoi usare per trovare x e y?",
   opzioni:["7x + 11y = 43 e 4x + 12y = 79", "7x + 4y = 43 e 11x + 12y = 79", "7x + 4x = 43 e 11y + 12y = 79", "11x + 4y = 43 e 7x + 12y = 79"], giusta:1,
   spiegazione:"Ogni frase diventa un'equazione: 7 arance (7x) più 4 limoni (4y) costano 43; 11 arance (11x) più 12 limoni (12y) costano 79."},
  {id:"er-21", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"numero", giusta:11,
   testo:"Se a + 2b = 5 e c = 3, qual è il valore di a + 2(b + c)?",
   spiegazione:"a + 2(b + c) = a + 2b + 2c = 5 + 2 · 3 = 11. Non serve conoscere a e b separatamente."},
  {id:"er-22", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Se a/b = 70, allora a/(2b) = …", opzioni:["35", "68", "72", "140"], giusta:0,
   spiegazione:"Raddoppiando il denominatore il risultato si dimezza: 70 : 2 = 35."},
  {id:"er-23", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Quale delle seguenti espressioni è uguale a 2x − 3y + 7x + 5y?", opzioni:["5x + 2y", "5x + 8y", "9x + 2y", "9x + 8y"], giusta:2,
   spiegazione:"Si sommano i termini simili: 2x + 7x = 9x e −3y + 5y = 2y."},
  {id:"er-24", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Quale tra le seguenti scritture è equivalente a 4x − x + 7y − 2y?", opzioni:["9", "9xy", "4 + 5y", "3x + 5y"], giusta:3,
   spiegazione:"4x − x = 3x e 7y − 2y = 5y. 3x e 5y non sono simili: non si possono sommare."},
  {id:"er-25", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Se a = 3 e b = −1, qual è il valore di 2a + 3(2 − b)?", opzioni:["15", "14", "13", "9"], giusta:0,
   spiegazione:"2 · 3 + 3 · (2 − (−1)) = 6 + 3 · 3 = 6 + 9 = 15."},
  {id:"er-26", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Il primo tubo è lungo x metri e il secondo tubo è lungo y volte il primo. Quanto è lungo il secondo tubo?", opzioni:["xy metri.", "x + y metri.", "x/y metri.", "y/x metri."], giusta:0,
   spiegazione:"«y volte il primo» vuol dire moltiplicare x per y: xy metri."},
  {id:"er-27", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"In Zedlandia il costo totale per spedire un pacco è dato da y = 4x + 30, dove x è il peso in grammi e y il costo in zed. Se hai 150 zed, quanti grammi puoi spedire?", opzioni:["630", "150", "120", "30"], giusta:3,
   spiegazione:"150 = 4x + 30 → 4x = 120 → x = 30 grammi."},
  {id:"er-28", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Quale delle seguenti scritture è uguale a 2(x + y) − (2x − y)?", opzioni:["3y", "y", "4x + 3y", "4x + 2y"], giusta:0,
   spiegazione:"2x + 2y − 2x + y = 3y: il meno davanti alla parentesi cambia il segno di tutti i termini."},
  {id:"er-29", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"2a^2 × 3a = …", opzioni:["5a^2", "5a^3", "6a^2", "6a^3"], giusta:3,
   spiegazione:"Si moltiplicano i coefficienti (2 · 3 = 6) e si sommano gli esponenti di a (2 + 1 = 3): 6a³."},
  {id:"er-30", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla", figura:REL.r30,
   testo:"La tabella riporta una relazione tra x e y. Quale equazione esprime la relazione tra x e y?", opzioni:["y = x + 4", "y = x + 1", "y = 2x − 1", "y = 3x − 2"], giusta:2,
   spiegazione:"Quando x aumenta di 1, y aumenta di 2: c'è 2x. Controlla: per x = 1, 2 · 1 − 1 = 1; per x = 5, 2 · 5 − 1 = 9."},
  {id:"er-31", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla", figura:REL.r31,
   testo:"Un listello di legno di 60 cm è stato tagliato in pezzi di lunghezza y e pezzi di lunghezza 3y per costruire la cornice in figura. Quale equazione permette di calcolare la lunghezza y?", opzioni:["12y = 60", "12y = 60y", "5y = 60", "3y^3 = 60"], giusta:0,
   spiegazione:"La cornice ha 2 lati di 3y e 6 lati di y: 6y + 6y = 12y. Tutto il listello è 60 cm: 12y = 60, quindi y = 5 cm."},
  {id:"er-32", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla", figura:REL.r32,
   testo:"Osserva lo schema. Quale delle seguenti equazioni può rappresentarlo?", opzioni:["3 · 2x = 53", "x + 3x = 53", "2x + 3 = 53", "3 + x^2 = 53"], giusta:2,
   spiegazione:"Il segmento lungo 53 è fatto di x, 3 e ancora x: x + 3 + x = 2x + 3 = 53."},
  {id:"er-33", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"completa", giuste:["180", "300"],
   testo:"Paola, quando corre, consuma 60 kcal per ogni chilometro percorso. Completa:\n1 km → 60 kcal\n3 km → ___ kcal\n5 km → ___ kcal",
   spiegazione:"Ogni chilometro vale 60 kcal: 3 · 60 = 180 e 5 · 60 = 300."},
  {id:"er-34", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Paola, quando corre, consuma 60 kcal per ogni chilometro. Se n indica il numero di chilometri, quale formula permette di calcolare quante kcal (k) consuma correndo?", opzioni:["k = 60 · n", "k = 60 : n", "k = n : 60", "k = n + 60 + 60"], giusta:0,
   spiegazione:"Per ogni chilometro si aggiungono 60 kcal: k = 60 · n (le kcal sono direttamente proporzionali ai km)."},
  {id:"er-35", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"completa", figura:REL.r33, giuste:["390", "450"],
   testo:"Paola consuma 60 kcal al chilometro quando corre e 30 kcal al chilometro quando cammina. Oggi ha fatto 10 km: ha corso i primi 3 km, poi ha camminato per 5 km, poi ha corso di nuovo fino alla fine. Il grafico mostra le kcal consumate nei primi 8 km.\nQuante kcal ha consumato in tutto dopo 9 km? ___ kcal\nE dopo 10 km? ___ kcal",
   spiegazione:"Dopo 8 km è a 330 kcal. Negli ultimi 2 km corre di nuovo: + 60 per ogni km. Al 9° km 330 + 60 = 390, al 10° km 390 + 60 = 450."},
  {id:"er-36", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"completa", figura:REL.r34, giuste:["12", "7", "10", "11", "19", "38"],
   testo:"Luisa usa 2 mollette per ogni telo; Giovanna accosta i teli e usa una molletta in comune tra due teli vicini, come in figura (2 teli: Luisa 4 mollette, Giovanna 3). Completa:\n6 teli: Luisa ___ mollette, Giovanna ___ mollette\n___ teli: Luisa 20 mollette, Giovanna ___ mollette\n___ teli: Luisa ___ mollette, Giovanna 20 mollette",
   spiegazione:"Luisa usa 2 mollette per telo: 2n. Giovanna ne usa una in più dei teli: n + 1. Con 6 teli: 12 e 7. Luisa 20 → 10 teli → Giovanna 11. Giovanna 20 → 19 teli → Luisa 38."},
  {id:"er-37", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla", figura:REL.r34,
   testo:"Quale espressione rappresenta il numero di mollette usate da Giovanna per stendere n teli?", opzioni:["n − 1", "n + 1", "2n − 1", "n + 2"], giusta:1,
   spiegazione:"Con 2 teli 3 mollette, con 3 teli 4, con 4 teli 5: sempre una in più dei teli, n + 1."},
  {id:"er-38", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla", figura:REL.r34,
   testo:"Giovanna e Luisa stendono lo stesso numero di teli. Giovanna usa x mollette. Quale espressione permette di calcolare il numero di mollette che usa Luisa?", opzioni:["(x − 1) · 2", "2x − 1", "x + 1", "x : 2 + 1"], giusta:0,
   spiegazione:"Giovanna usa n + 1 = x mollette, quindi i teli sono x − 1. Luisa ne usa 2 per telo: (x − 1) · 2."},
  {id:"er-39", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Sugli aerei si può telefonare pagando 7 euro per la connessione più 2 euro per ogni minuto. Quale espressione indica il costo c di una telefonata di m minuti?", opzioni:["c = 7 · m + 2", "c = 7 + 2 · m", "c = 7 · m + 2 · m", "c = (m + 7) · 2"], giusta:1,
   spiegazione:"7 euro si pagano una volta sola; 2 euro si pagano per ogni minuto (2 · m): c = 7 + 2m."},
  {id:"er-40", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Andrea ha il doppio dei libri di Roberto. Valerio ha sei libri più di Roberto. Se x indica il numero di libri di Roberto, quale espressione rappresenta il numero totale di libri dei tre ragazzi?", opzioni:["3x + 6", "3x + 8", "4x + 6", "5x + 6", "8x + 2"], giusta:2,
   spiegazione:"Roberto x, Andrea 2x, Valerio x + 6. Totale: x + 2x + x + 6 = 4x + 6."},
  {id:"er-41", classe:"3ª", ambito:"Numeri", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Due numeri a e b (con b diverso da 0) sono tali che a/b = 2. Scegli l'affermazione corretta.",
   opzioni:["Se a è maggiore di 0, allora anche b deve essere maggiore di 0.", "a e b devono essere di segno opposto.", "Né a né b possono essere negativi.", "Se a è minore di 1, allora b è necessariamente negativo."], giusta:0,
   spiegazione:"Il quoziente è positivo, quindi a e b hanno lo stesso segno: se a è positivo lo è anche b. Possono anche essere tutti e due negativi (−4 : −2 = 2); con a = 0,5 e b = 0,25 la D è falsa."},
  {id:"er-42", classe:"3ª", ambito:"Numeri", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"L'insegnante chiede: «Prendiamo un numero naturale n. Il risultato di n(n − 1) è sempre pari, sempre dispari o a volte pari e a volte dispari?»\nRoberto: «Può essere sia pari che dispari, perché n è un numero qualsiasi».\nAngela: «È sempre dispari, perché n − 1 indica un numero dispari».\nIlaria: «È sempre pari, perché 3 × (3 − 1) fa 6, che è pari».\nChiara: «È sempre pari, perché n e (n − 1) sono numeri consecutivi e quindi uno dei due deve essere pari».\nChi ha ragione e dà la spiegazione corretta?", opzioni:["Roberto", "Angela", "Ilaria", "Chiara"], giusta:3,
   spiegazione:"Di due numeri consecutivi uno è sempre pari, e un prodotto con un fattore pari è pari. Ilaria ha la risposta giusta ma un solo esempio non basta a dimostrarla."},
  {id:"er-43", classe:"3ª", ambito:"Numeri", capitolo:"Equazioni e relazioni", tipo:"multipla",
   testo:"Se a è un numero dispari, quale affermazione su 3(a + 1) è corretta?",
   opzioni:["3(a + 1) è dispari, perché il triplo di un numero è dispari", "3(a + 1) è dispari, perché il prodotto di due numeri dispari è dispari", "3(a + 1) può essere pari o dispari, perché per esempio 3 × 2 = 6 e 3 × 5 = 15", "3(a + 1) è pari, perché (a + 1) è un numero pari"], giusta:3,
   spiegazione:"Se a è dispari, a + 1 è pari; un numero moltiplicato per un pari dà sempre un pari."},
  /* ===== Statistica · 3ª media (quesiti adattati dalle prove INVALSI) ===== */
  {id:"st-01", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Statistica", tipo:"numero", figura:DATI.d01, giusta:3,
   testo:"La tabella riassume le statistiche della squadra di Brescia in una partita di pallacanestro finita 92-94. Quanti sono i giocatori che hanno realizzato un numero di punti superiore alla media?",
   spiegazione:"La media è 94 punti : 9 giocatori ≈ 10,4 punti. Hanno fatto di più solo Gergati (14), Goldwire (29) e Thompson (18): 3 giocatori."},
  {id:"st-02", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Statistica", tipo:"multipla", figura:DATI.d01,
   testo:"Guardando la stessa tabella, quale giocatore ha realizzato un numero di punti pari alla mediana?",
   opzioni:["Il numero 7, Bushati Franko", "Il numero 13, Gergati Lorenzo", "Il numero 14, Ghersetti Mario Jose", "Il numero 18, Busma Deividas"], giusta:3,
   spiegazione:"In ordine: 2, 3, 4, 5, 9, 10, 14, 18, 29. Sono 9 valori: la mediana è il 5° valore, 9 punti, cioè Busma Deividas."},
  {id:"st-03", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Statistica", tipo:"multipla",
   testo:"Antonella ha 7 anni, sua sorella Bianca ha 5,5 anni. Qual è l'età dell'altra sorella Carla, se l'età media delle tre sorelle è 7 anni?", opzioni:["6,5", "7,5", "8,5", "9,5"], giusta:2,
   spiegazione:"Se la media di 3 sorelle è 7, la somma delle età è 3 · 7 = 21. Carla ha 21 − 7 − 5,5 = 8,5 anni."},
  {id:"st-04", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Statistica", tipo:"multipla", figura:DATI.d03,
   testo:"In un'indagine sul numero di gelati mangiati a Ferragosto sono state intervistate 100 persone. Quanti intervistati hanno mangiato almeno 2 gelati?", opzioni:["15", "17", "21", "38"], giusta:3,
   spiegazione:"«Almeno 2» vuol dire 2 o più: 21 + 15 + 0 + 2 = 38."},
  {id:"st-05", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Statistica", tipo:"numero", figura:DATI.d03, giusta:1.5,
   testo:"Sempre nell'indagine sui gelati di Ferragosto, qual è la media dei gelati mangiati dagli intervistati?",
   spiegazione:"Gelati in tutto: 0 · 9 + 1 · 53 + 2 · 21 + 3 · 15 + 4 · 0 + 5 · 2 = 0 + 53 + 42 + 45 + 0 + 10 = 150. Media: 150 : 100 = 1,5 gelati."},
  {id:"st-06", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Statistica", tipo:"multipla",
   testo:"Un insieme di dati è costituito dai quattro valori 20; 30; 50; 60. A questi se ne aggiunge un altro e la media aritmetica dei cinque valori risulta 50. Qual è il valore del dato aggiunto?", opzioni:["10", "40", "50", "90"], giusta:3,
   spiegazione:"Con media 50, i cinque valori sommano 5 · 50 = 250. I primi quattro sommano 160: il quinto è 250 − 160 = 90."},
  {id:"st-07", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Statistica", tipo:"multipla", figura:DATI.d05,
   testo:"Nella tabella ci sono le frequenze relative di alcune lettere nella frase «Mi sto preparando bene per l'esame di matematica». Chi l'ha compilata ha commesso un errore. Qual è la riga sbagliata?", opzioni:["c", "b", "a", "d"], giusta:3,
   spiegazione:"La frase ha 40 lettere. La «s» compare 2 volte (sto, esame): 2/40 = 5%, non 4%. Le altre sono giuste: m 4/40 = 10%, a 6/40 = 15%, i 3/40 = 7,5%."},
  {id:"st-08", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Statistica", tipo:"numero", giusta:6.5,
   testo:"Nelle gare di tuffi il punteggio del tuffo è la media dei punteggi dei giudici. Giulia ha ottenuto: 7,0  7,5  4,5  5,5  7,0  7,5  6,0  7,0. Qual è il punteggio del suo tuffo?",
   spiegazione:"Somma: 7 + 7,5 + 4,5 + 5,5 + 7 + 7,5 + 6 + 7 = 52. I giudici sono 8: 52 : 8 = 6,5."},
  {id:"st-09", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Statistica", tipo:"numero", giusta:6,
   testo:"Con quale valore mancante la media aritmetica della sequenza 2, 8, 4, ___ è 5?",
   spiegazione:"Quattro valori con media 5 sommano 20. 2 + 8 + 4 = 14, quindi manca 20 − 14 = 6."},
  {id:"st-10", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Statistica", tipo:"multipla",
   testo:"In tre prove Giuseppe ha ottenuto i punteggi 78, 76 e 74, mentre Maria ha ottenuto 72, 82 e 74. Come risulta il punteggio medio di Giuseppe rispetto a quello di Maria?",
   opzioni:["Il punteggio medio di Giuseppe è più alto di 1 punto.", "Il punteggio medio di Giuseppe è più basso di 1 punto.", "I punteggi medi di Giuseppe e di Maria sono gli stessi.", "Il punteggio medio di Giuseppe è più alto di 2 punti."], giusta:2,
   spiegazione:"Giuseppe: 228 : 3 = 76. Maria: 228 : 3 = 76. Le medie sono uguali."},
  {id:"st-11", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Statistica", tipo:"multipla", figura:DATI.d09,
   testo:"La tabella riporta il punteggio conseguito in un test dagli studenti di una classe (massimo 10). Quanti hanno totalizzato un punteggio maggiore di 7?", opzioni:["2", "8", "10", "12"], giusta:1,
   spiegazione:"«Maggiore di 7» vuol dire 8, 9 o 10: 4 + 3 + 1 = 8 studenti (il 7 non si conta)."},
  {id:"st-12", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Statistica", tipo:"multipla",
   testo:"Un venditore di automobili ha pubblicato questa pubblicità: «Vecchie e nuove automobili in vendita a prezzi diversi, prezzo medio 5.000 euro». Quale affermazione è vera?",
   opzioni:["La maggior parte delle automobili costa fra 4.000 e 6.000 euro.", "Metà delle automobili costa meno di 5.000 euro e metà costa più di 5.000 euro.", "Almeno una automobile costa 5.000 euro.", "Alcune automobili costano meno di 5.000 euro."], giusta:3,
   spiegazione:"I prezzi sono diversi, quindi non sono tutti uguali a 5.000: se la media è 5.000, qualcuna deve costare di meno (e qualcuna di più). La B parla della mediana, non della media."},
  {id:"st-13", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Statistica", tipo:"completa", figura:DATI.d11t, giuste:["3", "2,4", "matematica"],
   testo:"Dieci alunni danno un punteggio da 1 (non mi piace affatto) a 5 (mi piace molto) alla matematica e alla storia. Completa.\nPunteggio medio per la matematica = ___\nPunteggio medio per la storia = ___\nLa materia preferita dal gruppo è la ___",
   spiegazione:"Matematica: 30 : 10 = 3. Storia: 24 : 10 = 2,4. La media più alta è quella della matematica."},
  {id:"st-14", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Statistica", tipo:"vf", figura:DATI.d11g,
   testo:"Nel grafico ogni alunno è segnato con il suo punteggio per la matematica (in orizzontale) e per la storia (in verticale): Aldo, per esempio, ha dato 1 alla matematica e 2 alla storia. Indica se ciascuna affermazione è vera o falsa.",
   righe:[{t:"A tutti gli alunni del gruppo la matematica piace più della storia.", v:false}, {t:"Quasi la metà degli alunni ha dato a entrambe le materie lo stesso punteggio.", v:true}, {t:"Per due alunni entrambe le materie sono indifferenti.", v:false}],
   spiegazione:"Ad Aldo piace più la storia, quindi la prima è falsa. Lo stesso punteggio lo danno Lisa, Gianni, Giorgia e Claudia: 4 su 10, quasi la metà. «Indifferente» è il 3: solo Giorgia ha dato 3 a tutte e due."},
  {id:"st-15", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Statistica", tipo:"multipla",
   testo:"Una scuola ha dieci classi, con una media di 22 alunni per classe. Le classi con 21 alunni sono sei; le classi con 24 alunni sono tre. Quanti alunni ci sono nella decima classe?", opzioni:["20", "22", "23", "25"], giusta:1,
   spiegazione:"In tutto gli alunni sono 10 · 22 = 220. Sei classi da 21 (126) e tre da 24 (72) fanno 198: nella decima ce ne sono 220 − 198 = 22."},
  {id:"st-16", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Statistica", tipo:"numero", figura:DATI.d13, giusta:9, unita:"km/h",
   testo:"Luca registra la sua velocità in bicicletta ogni decimo di secondo. Il grafico mostra le velocità al passare del tempo. Qual è la moda delle velocità raggiunte da Luca tra l'istante A e l'istante B?",
   spiegazione:"La moda è il valore che compare più spesso. Da circa 3 a 18 secondi Luca va sempre a 9 km/h: è la velocità registrata più volte."},
  {id:"st-17", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Statistica", tipo:"numero", figura:DATI.d14, giusta:3,
   testo:"Il grafico rappresenta i gol a partita del San Lorenzo nelle 10 partite di campionato; la linea rossa è la media, 2,5 gol a partita. Quanti gol ha segnato il San Lorenzo nella sesta partita (p6)?",
   spiegazione:"Con media 2,5 in 10 partite, i gol in tutto sono 25. Nelle altre nove partite: 2 + 1 + 3 + 3 + 1 + 3 + 5 + 2 + 2 = 22. Nella sesta: 25 − 22 = 3."},
  {id:"st-18", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Statistica", tipo:"multipla",
   testo:"In alcune facoltà il voto di laurea si calcola con la formula V = (M : 3) · 11 + T, dove M è la media dei voti (da 18 a 30) e T il punteggio della tesi (da 5 a 11). La media M di Irene è 24. Il suo voto V di laurea può essere 90?",
   opzioni:["No, perché con M = 24 il voto è almeno 93", "Sì, perché basta prendere 2 punti nella tesi", "Sì, perché 90 è il voto più basso possibile", "No, perché con M = 24 il voto è al massimo 88"], giusta:0,
   spiegazione:"(24 : 3) · 11 = 88. A questo si aggiunge T, che vale almeno 5: V è almeno 93 (e al massimo 99). Quindi 90 non è possibile."},
  {id:"st-19", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Statistica", tipo:"multipla",
   testo:"Con la formula V = (M : 3) · 11 + T, la media M dei voti di Pietro è 27. Pietro vuole ottenere almeno 105 come voto V di laurea. Qual è il punteggio minimo T che dovrà ottenere nella tesi?", opzioni:["5", "6", "8", "11"], giusta:1,
   spiegazione:"(27 : 3) · 11 = 99. Per arrivare almeno a 105 servono 105 − 99 = 6 punti nella tesi."},

  /* ===== Probabilità · 3ª media (quesiti adattati dalle prove INVALSI) ===== */
  {id:"pr-01", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla",
   testo:"Nel sacchetto A ci sono 4 palline rosse e 8 nere; nel sacchetto B ci sono 4 palline rosse e 6 nere. Completa: estrarre una pallina rossa dal sacchetto A è … probabile che estrarla dal sacchetto B.", opzioni:["più", "meno", "ugualmente"], giusta:1,
   spiegazione:"Sacchetto A: 4 rosse su 12, cioè 1/3 ≈ 33%. Sacchetto B: 4 rosse su 10 = 40%. Dal sacchetto A è meno probabile."},
  {id:"pr-02", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"completa", giuste:["4", "2"],
   testo:"Nel sacchetto A ci sono 4 palline rosse e 8 nere; nel sacchetto B 4 rosse e 6 nere. Giovanni distribuisce fra i due sacchetti altre 6 palline rosse in modo che la probabilità di estrarre una rossa sia la stessa nei due sacchetti. Quante palline rosse aggiunge in ciascun sacchetto?\nSacchetto A: ___\nSacchetto B: ___",
   spiegazione:"Prova le possibilità. Con 4 nel sacchetto A e 2 nel B: A ha 8 rosse su 16 e B ha 6 rosse su 12, cioè 1/2 in tutti e due."},
  {id:"pr-03", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla",
   testo:"Anna e Daniele tirano due dadi e moltiplicano i due numeri (per esempio 4 × 3 = 12). Anna vince se il prodotto è pari, Daniele se è dispari. Hanno la stessa probabilità di vincere?",
   opzioni:["Sì, perché i numeri pari e dispari sul dado sono tre e tre", "No, perché il prodotto è dispari solo se tutti e due i numeri sono dispari", "Sì, perché ognuno ha una possibilità su due", "No, perché il prodotto è pari solo se tutti e due i numeri sono pari"], giusta:1,
   spiegazione:"Il prodotto è dispari solo con dispari × dispari: 3 · 3 = 9 casi su 36, cioè 1/4. Anna vince negli altri 27 casi, 3/4: ha molta più probabilità."},
  {id:"pr-04", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"completa", giuste:["12", "3"],
   testo:"Si lancia prima una moneta (testa T o croce C) e poi un dado. Completa.\nI casi possibili, come T;1 … T;6 e C;1 … C;6, sono in tutto ___\nI casi con una croce e un numero dispari sono ___",
   spiegazione:"2 facce della moneta per 6 facce del dado: 2 · 6 = 12 casi. Croce e dispari: C;1, C;3, C;5, cioè 3 casi."},
  {id:"pr-05", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla",
   testo:"Si lancia prima una moneta e poi un dado. La probabilità che escano una croce e un numero dispari è…", opzioni:["1/2", "3/12", "3/8", "2/12"], giusta:1,
   spiegazione:"I casi possibili sono 12; quelli favorevoli (C;1, C;3, C;5) sono 3: 3/12, cioè 1/4."},
  {id:"pr-06", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla", figura:DATI.p04,
   testo:"Il grafico mostra il numero dei cioccolatini di diversi gusti in una scatola. Prendendo un cioccolatino a caso, qual è la probabilità di scegliere un cioccolatino alla nocciola?", opzioni:["6/14", "6/40", "6/34", "1/4"], giusta:1,
   spiegazione:"I cioccolatini sono 14 + 12 + 8 + 6 = 40; quelli alla nocciola 6: 6/40."},
  {id:"pr-07", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla",
   testo:"Lanciando una monetina la probabilità che esca testa è 1/2. In quattro lanci di seguito è uscito sempre testa. Che cosa è probabile che accada lanciandola una quinta volta?",
   opzioni:["È più probabile che esca croce.", "È più probabile che esca testa.", "È ugualmente probabile che esca testa o croce.", "È necessario avere maggiori informazioni per rispondere."], giusta:2,
   spiegazione:"La moneta non ricorda i lanci precedenti: ogni lancio è indipendente, testa e croce restano a 1/2."},
  {id:"pr-08", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla",
   testo:"Una scatola contiene 20 biglietti numerati da 1 a 20, un'altra 100 biglietti numerati da 1 a 100. Senza guardare estrai un biglietto da ognuna. Da quale scatola hai la maggiore probabilità di estrarre il numero 17?",
   opzioni:["Dalla scatola con 20 biglietti.", "Dalla scatola con 100 biglietti.", "Entrambe le scatole danno la stessa probabilità.", "È impossibile dirlo."], giusta:0,
   spiegazione:"In tutte e due c'è un solo 17: la probabilità è 1/20 nella prima e 1/100 nella seconda. 1/20 è più grande."},
  {id:"pr-09", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla", figura:DATI.p07,
   testo:"Una rilevazione sul numero di film visti al cinema nell'ultimo mese da un gruppo di ragazzi ha dato i dati in tabella. Quanti ragazzi hanno visto meno di 2 film?", opzioni:["16", "24", "18", "29"], giusta:2,
   spiegazione:"«Meno di 2» vuol dire 0 o 1 film: 10 + 8 = 18 ragazzi."},
  {id:"pr-10", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla", figura:DATI.p07,
   testo:"In base alla stessa rilevazione sui film, qual è la probabilità che un ragazzo intervistato scelto a caso abbia visto più di due film nell'ultimo mese?", opzioni:["8%", "9% circa", "12% circa", "15% circa"], giusta:2,
   spiegazione:"I ragazzi sono 10 + 8 + 5 + 2 + 1 = 26. Più di due film: 2 + 1 = 3. 3/26 ≈ 0,115, cioè circa il 12%."},
  {id:"pr-11", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla", figura:DATI.p08,
   testo:"La tabella mostra il numero di iscritti a un club sportivo. Se viene scelta a caso una persona iscritta, qual è la probabilità che sia un maschio?", opzioni:["20/35", "1/2", "35/40", "35/75"], giusta:3,
   spiegazione:"Gli iscritti sono 20 + 15 + 18 + 22 = 75; i maschi 20 + 15 = 35: 35/75."},
  {id:"pr-12", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"numero", figura:DATI.p08, giusta:37 / 75, scritta:"37/75",
   testo:"Sempre nel club sportivo, qual è la probabilità che la persona scelta a caso abbia più di 18 anni? (Scrivila come frazione, per esempio 3/4.)",
   spiegazione:"I maggiori di 18 anni sono 15 + 22 = 37 su 75 iscritti: 37/75."},
  {id:"pr-13", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"vf", figura:DATI.p09,
   testo:"Un dado non truccato è stato lanciato 70 volte. La tabella riporta quante volte è uscito ciascun numero. Indica se ciascuna affermazione è vera o falsa.",
   righe:[{t:"Poiché il 5 è uscito meno volte, la probabilità che esca 5 nel lancio successivo è maggiore rispetto agli altri numeri.", v:false},
     {t:"Poiché il 4 è uscito più volte, la probabilità che esca 4 nel lancio successivo è maggiore rispetto agli altri numeri.", v:false},
     {t:"La probabilità che esca 5 nel lancio successivo è uguale a quella che esca 4.", v:true}],
   spiegazione:"Il dado non ricorda i lanci precedenti: a ogni lancio ogni numero ha probabilità 1/6, qualunque cosa sia uscita prima."},
  {id:"pr-14", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"numero", figura:DATI.p10, giusta:1 / 6, scritta:"1/6",
   testo:"Elena compie gli anni in giugno. Il calendario di giugno 2010 mostra evidenziati i giorni festivi. Qual è la probabilità che Elena compia gli anni in un giorno festivo? (Scrivila come frazione.)",
   spiegazione:"Giugno ha 30 giorni; i festivi sono 5 (il 2 e le domeniche 6, 13, 20, 27): 5/30 = 1/6."},
  {id:"pr-15", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla",
   testo:"Nel lancio di due dadi, qual è la probabilità che la somma dei due numeri sia 9?", opzioni:["4/12", "2/9", "1/9", "9/36"], giusta:2,
   spiegazione:"I casi possibili sono 6 · 6 = 36. Fanno 9: 3+6, 4+5, 5+4, 6+3, cioè 4 casi. 4/36 = 1/9."},
  {id:"pr-16", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla", figura:DATI.p13,
   testo:"Un'indagine sull'attività preferita nel tempo libero, fatta su un campione di 220 studenti di una scuola con 700 studenti, ha dato i risultati nel grafico. Qual è la probabilità che, estraendo a caso uno studente del campione, si ottenga un alunno che dedica il tempo libero alla lettura?", opzioni:["1/220", "1/10", "1/5", "1/70"], giusta:1,
   spiegazione:"La lettura è il 10% del campione: 10/100 = 1/10. Il numero degli studenti della scuola (700) non serve."},
  {id:"pr-17", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla",
   testo:"Marco, Lorenzo e Livia lanciano due volte una moneta per scegliere chi lava i piatti: 2 croci → Marco; 2 teste → Livia; una testa e una croce → Lorenzo. Tutti e tre hanno la stessa probabilità di lavare i piatti?",
   opzioni:["Sì, perché i casi sono tre: due croci, due teste, una testa e una croce", "No, perché Lorenzo ha più probabilità: testa e croce può uscire in due modi", "No, perché Marco e Livia hanno più probabilità", "Sì, perché la moneta non è truccata"], giusta:1,
   spiegazione:"I casi possibili sono 4: TT, TC, CT, CC. Marco e Livia hanno 1 caso ciascuno (1/4); Lorenzo ne ha 2, TC e CT (2/4 = 1/2)."},
  {id:"pr-18", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla",
   testo:"Nel sacchetto A ci sono 11 palline rosse e 14 blu; nel sacchetto B 18 rosse e 22 blu. Si vince se si estrae una pallina rossa. In quale sacchetto conviene pescare?",
   opzioni:["Nel sacchetto A, perché ci sono 8 palline blu in meno che nel sacchetto B.", "Nel sacchetto B, perché le palline rosse sono 7 in più che nel sacchetto A.", "Nel sacchetto B, perché il rapporto tra casi favorevoli e casi possibili è maggiore rispetto al sacchetto A.", "Nel sacchetto A, perché il rapporto tra casi favorevoli e casi possibili è maggiore rispetto al sacchetto B."], giusta:2,
   spiegazione:"A: 11/25 = 44%. B: 18/40 = 45%. Conta il rapporto tra rosse e palline totali, non il numero di rosse: conviene B, di pochissimo."},
  {id:"pr-19", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla",
   testo:"Nel lancio di un dado a forma di tetraedro (piramide a base triangolare con le facce numerate da 1 a 4), qual è la probabilità che esca un numero pari?", opzioni:["40%", "50%", "75%", "25%"], giusta:1,
   spiegazione:"Le facce sono 4 (1, 2, 3, 4) e quelle pari sono 2: 2/4 = 50%."},
  {id:"pr-20", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla",
   testo:"Carlo ha 5 paia di calze blu e 5 paia di calze rosse, tutte spaiate in un cassetto. Al buio, quante calze deve prendere come minimo per essere sicuro di averne due di colore diverso?", opzioni:["3", "11", "2", "6"], giusta:1,
   spiegazione:"Le calze di ogni colore sono 10. Nel caso più sfortunato le prime 10 sono tutte dello stesso colore: solo l'11ª è sicuramente dell'altro."},
  {id:"pr-21", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla",
   testo:"In una scatola ci sono dei bigliettini con i numeri 2, 3, 4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 25. Qual è la probabilità di pescare un bigliettino con un numero pari e multiplo di 3?", opzioni:["13/14", "10/14", "11/14", "3/14"], giusta:3,
   spiegazione:"I bigliettini sono 14. Pari e multipli di 3 insieme sono 6, 12 e 18: 3/14."},
  {id:"pr-22", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla",
   testo:"In una terza media di 30 studenti, la probabilità che uno studente scelto a caso abbia meno di 13 anni è 1/5. Quanti studenti hanno meno di 13 anni?", opzioni:["Due.", "Tre.", "Quattro.", "Cinque.", "Sei."], giusta:4,
   spiegazione:"1/5 di 30 = 30 : 5 = 6 studenti."},
  {id:"pr-23", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla", figura:DATI.p20,
   testo:"Una ruota è divisa in 24 settori uguali. 1/8 dei settori è blu, 1/24 è viola, 1/2 è arancione e 1/3 è rosso. Facendo girare la freccia, su quale colore è MENO probabile che si fermi?", opzioni:["Blu.", "Viola.", "Arancione.", "Rosso."], giusta:1,
   spiegazione:"In settori: blu 3, viola 1, arancione 12, rosso 8. Il viola ha un solo settore."},
  {id:"pr-24", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla",
   testo:"Una scuola è frequentata da 1.200 studenti. Su un campione di 100 studenti scelti a caso, 45 sono ragazzi. Qual è probabilmente il numero dei ragazzi della scuola?", opzioni:["450", "500", "540", "600"], giusta:2,
   spiegazione:"Nel campione i ragazzi sono il 45%. Il 45% di 1200 è 1200 · 0,45 = 540."},
  {id:"pr-25", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla",
   testo:"Sofia ha un sacchetto con 16 biglie: 8 rosse e 8 nere. Ne estrae 2 senza rimetterle dentro: sono tutte e due nere. Poi estrae una terza biglia. Che cosa puoi dire sul suo probabile colore?",
   opzioni:["È più probabile che sia rossa che nera.", "È più probabile che sia nera che rossa.", "È ugualmente probabile che sia rossa o nera.", "Non si può dire se sia più probabile rossa o nera."], giusta:0,
   spiegazione:"Nel sacchetto restano 14 biglie: 8 rosse e 6 nere. La rossa ha probabilità 8/14, la nera 6/14."},
  {id:"pr-26", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla",
   testo:"Una fabbrica produce 1000 lampadine, di cui 30 difettose. Ne vende 100, e di queste 12 sono difettose. Scegliendo a caso una lampadina tra quelle rimaste, qual è la probabilità che sia difettosa?", opzioni:["18/900", "108/900", "30/1000", "120/1000"], giusta:0,
   spiegazione:"Restano 1000 − 100 = 900 lampadine; le difettose rimaste sono 30 − 12 = 18: 18/900."},
  {id:"pr-27", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla",
   testo:"La combinazione del lucchetto di Luisa ha quattro rotelline con le cifre da 0 a 9. Luisa non ricorda per nulla la seconda cifra, ma sa che la prima è 6, la terza è 3 o 4 e l'ultima è 1. Quante combinazioni al massimo dovrà provare?", opzioni:["2", "3", "10", "20"], giusta:3,
   spiegazione:"La seconda cifra può essere una qualsiasi delle 10, la terza una delle 2: 10 · 2 = 20 combinazioni."},
  {id:"pr-28", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla",
   testo:"Nel superenalotto si scelgono sei numeri tra 1 e 90 e vince chi indovina i sei numeri estratti. Sara ha scelto 1, 2, 3, 4, 5, 6; Guglielmo 7, 12, 15, 23, 28, 34. Sara e Guglielmo hanno la stessa probabilità di vincere?",
   opzioni:["No, perché i numeri scelti da Sara sono consecutivi", "Sì, perché tutti i numeri hanno la stessa probabilità di essere estratti", "No, perché Sara e Guglielmo non hanno scelto gli stessi numeri", "Sì, perché non conosciamo i numeri usciti nelle estrazioni precedenti"], giusta:1,
   spiegazione:"Ogni sestina ha la stessa probabilità di essere estratta: 1, 2, 3, 4, 5, 6 non è né più né meno probabile delle altre."},
  {id:"pr-29", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"numero", figura:DATI.p27, giusta:10, unita:"alunni",
   testo:"La tabella riporta i voti di 40 alunni in una prova di Italiano (colonne) e una di Matematica (righe): per esempio, 5 alunni hanno preso 8 in Italiano e 6 in Matematica. Quanti alunni hanno preso lo stesso voto in Italiano e in Matematica?",
   spiegazione:"Si sommano le caselle sulla diagonale (stesso voto): 0 + 7 + 3 + 0 = 10 alunni."},
  {id:"pr-30", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla", figura:DATI.p27,
   testo:"Sempre nella tabella dei voti, quanti alunni hanno preso in Matematica un voto più alto che in Italiano?", opzioni:["7", "17", "13", "8"], giusta:2,
   spiegazione:"Sono le caselle sotto la diagonale: matematica 6 e italiano 5 (2); matematica 7 e italiano 5 o 6 (2 + 1); matematica 8 e italiano 5, 6 o 7 (0 + 1 + 7). In tutto 13."},
  {id:"pr-31", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"numero", figura:DATI.p27, giusta:0.1, scritta:"4/40",
   testo:"Sempre nella tabella dei voti, scegliendo a caso un alunno, qual è la probabilità che abbia preso 5 nella prova di Italiano? (Scrivila come frazione.)",
   spiegazione:"Nella colonna «Italiano voto 5» ci sono 0 + 2 + 2 + 0 = 4 alunni su 40: 4/40 = 1/10."},
  {id:"pr-32", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Probabilità", tipo:"multipla",
   testo:"In un sacchetto ci sono solo 4 palline blu. Quante palline verdi si devono aggiungere perché la probabilità di estrarre una pallina verde sia 2/3?", opzioni:["2", "12", "6", "8"], giusta:3,
   spiegazione:"Con 8 verdi le palline sono 12 e le verdi 8: 8/12 = 2/3. Le verdi devono essere il doppio delle blu."},
  /* ===== Insiemi e logica · 3ª media (quesiti adattati dalle prove INVALSI) ===== */
  {id:"lo-01", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Insiemi e logica", tipo:"multipla", figura:FT.l01,
   testo:"Relativamente al diagramma, che cosa si può affermare?",
   opzioni:["Aldo pratica meno sport di Giacomo e Giovanni non fa nessuno sport", "Aldo, Giovanni e Giacomo giocano nella stessa squadra", "Aldo e Giacomo giocano a calcio, Giovanni no", "Aldo pratica più sport di Giacomo"], giusta:3,
   spiegazione:"Aldo è nella parte comune di calcio e pallavolo: fa 2 sport. Giacomo è solo nel nuoto: 1 sport. Giovanni è nell'insieme «sport» ma in nessuno dei tre cerchi: fa uno sport diverso da questi."},
  {id:"lo-02", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Insiemi e logica", tipo:"multipla", figura:FT.l02,
   testo:"Osserva il diagramma. Che cosa puoi affermare?", opzioni:["Mary gioca a calcio.", "Dino gioca a calcio.", "Sara fa danza.", "Luca fa nuoto."], giusta:3,
   spiegazione:"Il cerchio del calcio è tutto dentro quello del nuoto: chi gioca a calcio fa anche nuoto, quindi Luca fa nuoto. Mary fa solo danza, Dino fa nuoto e danza, Sara fa solo nuoto."},
  {id:"lo-03", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Insiemi e logica", tipo:"multipla", figura:FT.l03,
   testo:"Quale affermazione è vera relativamente al diagramma di Venn?",
   opzioni:["Ogni elemento di A appartiene a B", "Ogni elemento di B appartiene ad A", "Ogni elemento che non appartiene ad A appartiene a B", "Ogni elemento di B non appartiene ad A"], giusta:1,
   spiegazione:"B è tutto dentro A: B è un sottoinsieme di A, quindi ogni elemento di B è anche di A. Non vale il contrario: A ha elementi fuori da B."},
  {id:"lo-04", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Insiemi e logica", tipo:"multipla", figura:FT.l04,
   testo:"Gli oggetti sulla bilancia sono in equilibrio. Sul piatto di sinistra ci sono un peso di 1 kg e metà mattone; sul piatto di destra un mattone. Qual è il peso del mattone?", opzioni:["0,5 kg", "1 kg", "2 kg", "3 kg"], giusta:2,
   spiegazione:"Togliendo mezzo mattone da tutti e due i piatti resta in equilibrio: 1 kg = mezzo mattone. Il mattone intero pesa 2 kg."},
  {id:"lo-05", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Insiemi e logica", tipo:"multipla", figura:FT.l05,
   testo:"Sara chiede agli studenti della sezione musicale della sua scuola qual è la loro materia preferita, e conclude che la musica è la materia preferita dagli studenti di tutta la scuola. Quale motivazione spiega meglio perché la conclusione potrebbe NON essere valida?",
   opzioni:["Sara non ha distinto le preferenze dei maschi da quelle delle femmine.", "Sara avrebbe dovuto intervistare solo gli studenti di terza media.", "Gli studenti intervistati non sono rappresentativi di tutti gli studenti della scuola.", "Gli studenti sono stati intervistati solo una volta."], giusta:2,
   spiegazione:"Chi frequenta la sezione musicale ama la musica più degli altri: il campione non rappresenta tutta la scuola, quindi non si può allargare la conclusione."},
  {id:"lo-06", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Insiemi e logica", tipo:"multipla",
   testo:"Dati gli insiemi A = {23, 24, 25} e B = {24, 25, 26}, qual è l'insieme unione di A e B?", opzioni:["{23, 24, 25}", "{24, 25}", "{23, 24, 25, 26}", "{24, 25, 26}"], giusta:2,
   spiegazione:"L'unione contiene tutti gli elementi che stanno in A o in B, ciascuno una volta sola: {23, 24, 25, 26}."},
  {id:"lo-07", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Insiemi e logica", tipo:"multipla",
   testo:"Dati gli insiemi A = {6, 7, 8} e B = {7, 8, 9}, qual è l'insieme intersezione di A e B?", opzioni:["Un insieme vuoto", "{7, 8}", "{6, 7, 8, 9}", "{7, 8, 9}"], giusta:1,
   spiegazione:"L'intersezione contiene solo gli elementi che stanno sia in A sia in B: 7 e 8."},
  {id:"lo-08", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Insiemi e logica", tipo:"multipla", figura:FT.l08,
   testo:"Quale diagramma rappresenta la relazione tra gli insiemi: primule, sassi, fiori?", opzioni:["Diagramma 4", "Diagramma 5", "Diagramma 2", "Diagramma 1"], giusta:2,
   spiegazione:"Le primule sono fiori: l'insieme delle primule sta dentro quello dei fiori. I sassi non hanno niente in comune con loro: sono un insieme separato. È il diagramma 2."},
  {id:"lo-09", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Insiemi e logica", tipo:"multipla", figura:FT.l08,
   testo:"Quale diagramma rappresenta la relazione tra gli insiemi: persone di colore, ingegneri, olandesi?", opzioni:["Diagramma 3", "Diagramma 1", "Diagramma 6", "Diagramma 5"], giusta:3,
   spiegazione:"Ci possono essere ingegneri olandesi, olandesi di colore, ingegneri di colore e anche ingegneri olandesi di colore: i tre insiemi si intersecano tutti. È il diagramma 5."},

  /* ===== Formule e tabelle · 3ª media (quesiti adattati dalle prove INVALSI) ===== */
  {id:"ft-01", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"numero", figura:FT.f01, giusta:36,
   testo:"In Europa i numeri delle scarpe corrispondono circa ai 3/2 della lunghezza del piede in cm. Negli USA i numeri sono diversi, come nella tabella. Giorgio ha il piede lungo 24 cm. Quale numero di scarpe dovrà comprare in Italia?",
   spiegazione:"I 3/2 di 24: 24 : 2 · 3 = 36."},
  {id:"ft-02", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"numero", figura:FT.f01, giusta:26, unita:"cm",
   testo:"John porta scarpe numero 7, misura USA. Qual è all'incirca la lunghezza del suo piede? (In Europa il numero è circa i 3/2 della lunghezza del piede in cm.)",
   spiegazione:"Dalla tabella il 7 USA corrisponde al 39 europeo. Il numero è i 3/2 del piede, quindi il piede è i 2/3 del numero: 39 : 3 · 2 = 26 cm."},
  {id:"ft-03", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"multipla", figura:FT.f01,
   testo:"Quale relazione permette di passare dal numero di scarpe USA (U) al numero europeo (E)?", opzioni:["E = U + 32", "E = 9U", "E = U − 32", "E = 3/2 · U"], giusta:0,
   spiegazione:"In ogni colonna il numero europeo è 32 più di quello USA: 4 + 32 = 36, 13 + 32 = 45."},
  {id:"ft-04", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"multipla",
   testo:"La formula L = L₀ + K · P dà la lunghezza L di una molla quando le si appende il peso P. L₀ è la lunghezza «a riposo» in cm; K dice di quanti cm si allunga la molla per ogni unità di peso. Quale formula si adatta meglio a «una molla molto corta e molto dura (cioè molto resistente alla trazione)»?",
   opzioni:["L = 10 + 0,5 · P", "L = 10 + 7 · P", "L = 80 + 0,5 · P", "L = 80 + 7 · P"], giusta:0,
   spiegazione:"Molto corta: L₀ piccola, 10 cm. Molto dura: si allunga poco, quindi K piccolo, 0,5."},
  {id:"ft-05", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"multipla",
   testo:"L'Indice di Massa Corporea si calcola con la formula IMC = peso : altezza^2 (peso in kg, altezza in metri). Carlo pesa 70 kg ed è alto 1,8 m. Qual è il suo Indice di Massa Corporea?", opzioni:["circa 3,8", "circa 19,4", "circa 21,6", "circa 38,9"], giusta:2,
   spiegazione:"1,8² = 3,24. 70 : 3,24 ≈ 21,6."},
  {id:"ft-06", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"multipla", figura:FT.f03,
   testo:"Carlo è alto 180 cm e pesa 70 kg. In quale zona del grafico si colloca?", opzioni:["Sottopeso", "Peso forma", "Sovrappeso", "Leggera obesità"], giusta:1,
   spiegazione:"Sul grafico: sali dai 180 cm fino ai 70 kg. Il punto cade nella fascia bianca del peso forma (che a 180 cm va da circa 60 a circa 81 kg)."},
  {id:"ft-07", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"multipla", figura:FT.f03,
   testo:"Luigi è alto 1,65 m e in base al grafico è in sovrappeso. Quale potrebbe essere il peso di Luigi?", opzioni:["Quasi 90 kg", "Compreso tra 70 e 80 kg", "Circa 60 kg", "Poco più di 50 kg"], giusta:1,
   spiegazione:"A 165 cm la fascia del sovrappeso va da circa 68 a circa 82 kg: tra 70 e 80 kg ci siamo. 90 kg è già obesità, 60 e 50 kg sono peso forma."},
  {id:"ft-08", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"multipla", figura:FT.f04,
   testo:"Nella tabella ci sono gli orari di due treni Eurostar da Roma a Milano. A che ora arriva a Firenze l'Eurostar 945, se viaggia alla stessa velocità dell'Eurostar 856?", opzioni:["12:14", "12:29", "12:31", "12:45"], giusta:1,
   spiegazione:"L'856 impiega da Roma a Firenze 1 ora e 44 minuti (8:30 → 10:14). Il 945 parte alle 10:45: 10:45 + 1:44 = 12:29. Controllo: da Firenze a Bologna l'856 impiega 62 minuti, e 12:29 + 62 minuti = 13:31, proprio l'orario del 945 a Bologna."},
  {id:"ft-09", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"completa", giuste:["17", "22", "27", "32", "37"],
   testo:"Paolo compra una tessera del cinema da 12 euro, con la quale ogni biglietto costa solo 5 euro. Completa la tabella: n è il numero di spettacoli, S il costo totale (tessera e biglietti) in euro.\nn = 0 → S = 12\nn = 1 → S = ___\nn = 2 → S = ___\nn = 3 → S = ___\nn = 4 → S = ___\nn = 5 → S = ___",
   spiegazione:"A ogni spettacolo si aggiungono 5 euro: 12, 17, 22, 27, 32, 37."},
  {id:"ft-10", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"multipla",
   testo:"Con la tessera del cinema da 12 euro ogni biglietto costa 5 euro. Quale formula dà il costo totale S al variare del numero n di spettacoli?", opzioni:["S = 12 + 5n", "S = 12 + 5", "S = 12 + n", "S = 12n + 5n"], giusta:0,
   spiegazione:"La tessera si paga una volta (12), i biglietti 5 euro ciascuno (5 · n): S = 12 + 5n."},
  {id:"ft-11", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"multipla", figura:FT.f05,
   testo:"Quale grafico rappresenta come varia il costo totale S (tessera da 12 euro e biglietti da 5 euro) al variare del numero n di spettacoli?", opzioni:["Grafico 1", "Grafico 2", "Grafico 3", "Grafico 4"], giusta:3,
   spiegazione:"Con 0 spettacoli si pagano già 12 euro, poi si sale di 5 a ogni spettacolo, sempre allo stesso modo: i punti partono da 12 e stanno su una retta. È il grafico 4."},
  {id:"ft-12", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"multipla", figura:FT.f06,
   testo:"Tagliando con una forbice si esercita una forza S, mentre l'oggetto oppone una resistenza T. La forza si calcola con S = (L · T) : M, dove L è la distanza tra il perno e il punto di taglio, M la distanza tra il perno e l'impugnatura. Quale formula descrive meglio la forbice da potare in figura, con le lame corte e i manici lunghi?",
   opzioni:["S = (7 · T) : 1", "S = (1 · T) : 7", "S = (2 · T) : 4", "S = (4 · T) : 2"], giusta:1,
   spiegazione:"In questa forbice L (le lame) è molto più corto di M (i manici): L = 1 e M = 7. Così S è solo 1/7 di T: si taglia un ramo con poca forza."},
  {id:"ft-13", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"multipla",
   testo:"Con la formula della forbice S = (L · T) : M, a quale forbice corrisponde S = (10 · T) : 5?",
   opzioni:["Una forbice con le lame molto corte, affilate e l'impugnatura molto robusta", "Una forbice con le lame lunghe come la distanza fra il perno fisso e l'impugnatura", "Una forbice con le lame più lunghe della distanza fra il perno fisso e l'impugnatura", "Una forbice con le lame più corte della distanza fra il perno fisso e l'impugnatura"], giusta:2,
   spiegazione:"L = 10 e M = 5: la distanza delle lame (L) è il doppio di quella dell'impugnatura (M). Le lame sono più lunghe."},
  {id:"ft-14", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"multipla", figura:FT.f07,
   testo:"La tabella riporta la distanza in km dei caselli dell'autostrada A11 dal casello di Firenze-Peretola. Quali sono i due caselli più vicini fra loro?",
   opzioni:["Firenze-Peretola – Firenze Ovest", "Chiesina Uzzanese – Altopascio", "Firenze Ovest – Prato Est", "Altopascio – Capannori"], giusta:1,
   spiegazione:"Si calcolano le differenze: 4,2; 4,8 (Firenze Ovest – Prato Est); 49,3 − 46,4 = 2,9 (Chiesina – Altopascio); 7,9 (Altopascio – Capannori). La più piccola è 2,9 km."},
  {id:"ft-15", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"numero", figura:FT.f07, giusta:49.2, unita:"km",
   testo:"Un automobilista entra in autostrada a Lucca ed esce al casello di Prato Ovest. Qual è la distanza tra i due caselli?",
   spiegazione:"Lucca è a 66 km, Prato Ovest a 16,8 km da Firenze-Peretola: 66 − 16,8 = 49,2 km."},
  {id:"ft-16", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"multipla", figura:FT.f07,
   testo:"Giovanni ha percorso tutta l'autostrada A11 (81 km) a una velocità media di 100 km/h. Quanto è durato il viaggio?", opzioni:["Circa un'ora e un quarto", "Circa un'ora", "Circa tre quarti d'ora", "Circa mezz'ora"], giusta:2,
   spiegazione:"Tempo = 81 : 100 = 0,81 ore, cioè circa 49 minuti: la risposta più vicina è tre quarti d'ora (45 minuti)."},
  {id:"ft-17", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"multipla",
   testo:"Quale delle seguenti è una formula inversa di a = 2b + 1?", opzioni:["b = 2a − 1", "b = (1/2)a − 1", "b = (a − 1) : 2", "b = a − 1/2"], giusta:2,
   spiegazione:"Si toglie 1: a − 1 = 2b. Poi si divide per 2: b = (a − 1) : 2."},
  {id:"ft-18", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"numero", figura:FT.f09, giusta:423.24, unita:"euro",
   testo:"La famiglia Rossi (due adulti e due bambini di 3 e 5 anni) noleggia per una settimana un'auto Modello Economica con GPS e i seggiolini per i due bambini. Quanto spende in tutto?",
   spiegazione:"Auto: 213,24. GPS: 15,40 · 7 = 107,80. Seggiolini: 7,30 · 7 · 2 = 102,20. Totale: 213,24 + 107,80 + 102,20 = 423,24 euro."},
  {id:"ft-19", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"numero", figura:FT.f09, giusta:102.2, unita:"euro",
   testo:"Quanto spende la famiglia Rossi per il noleggio dei seggiolini dei due bambini (Modello Economica, una settimana)?",
   spiegazione:"7,30 euro al giorno per 7 giorni per 2 seggiolini: 7,30 · 7 · 2 = 102,20 euro."},
  {id:"ft-20", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"multipla", figura:FT.f10,
   testo:"La piscina ACQUADOLCE offre un abbonamento mensile da 75 euro (offerta A) oppure un biglietto da 5 euro per ogni ingresso (offerta B). Quale retta del grafico descrive l'offerta A?",
   opzioni:["La retta 1, perché sale a ogni ingresso", "La retta 2, perché il costo resta sempre 75 euro", "La retta 1, perché parte da 0", "La retta 2, perché è tratteggiata"], giusta:1,
   spiegazione:"Con l'abbonamento si pagano 75 euro qualunque sia il numero di ingressi: è la retta orizzontale, la retta 2. La retta 1 è l'offerta B: 5 euro per ogni ingresso."},
  {id:"ft-21", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"numero", figura:FT.f10, giusta:15, unita:"ingressi",
   testo:"Con quanti ingressi in un mese le due offerte della piscina (75 euro di abbonamento, oppure 5 euro a ingresso) si equivalgono?",
   spiegazione:"Le rette si incontrano dove 5 · n = 75, cioè n = 15 ingressi."},
  {id:"ft-22", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"numero", figura:FT.f10, giusta:25, unita:"euro",
   testo:"Se in un mese si va in piscina 20 volte, quanto si risparmia facendo l'abbonamento mensile da 75 euro invece di pagare 5 euro a ingresso?",
   spiegazione:"Senza abbonamento: 20 · 5 = 100 euro. Con l'abbonamento: 75 euro. Si risparmiano 25 euro."},
  {id:"ft-23", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"completa", figura:FT.f11, giuste:["6", "7"],
   testo:"Il padre di Silvia riceve due proposte di lavoro. La tabella mostra come cresce lo stipendio annuo offerto dall'azienda A, il grafico quello dell'azienda B. In quale anno guadagnerà 40 000 euro?\nAzienda A: nel ___° anno\nAzienda B: nel ___° anno",
   spiegazione:"Azienda A: 37 000 nel 4° anno, poi + 1 500: 38 500 nel 5°, 40 000 nel 6°. Azienda B: sul grafico la linea arriva a 40 (migliaia) nel 7° anno."},
  {id:"ft-24", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"multipla", figura:FT.f11,
   testo:"Se il padre di Silvia vuole lavorare nell'azienda per dieci anni, quale proposta è più conveniente?",
   opzioni:["L'azienda A, perché in dieci anni guadagna in tutto di più", "L'azienda B, perché al 10° anno lo stipendio è più alto", "L'azienda B, perché il suo stipendio cresce in modo regolare", "Sono uguali, perché tutti e due arrivano a circa 45 000 euro"], giusta:0,
   spiegazione:"Conta la somma dei dieci stipendi. Azienda A: 34 000 + 34 500 + 35 500 + 37 000 + 38 500 + 40 000 + 41 500 + 43 000 + 44 500 + 46 000 = 394 500. Azienda B: da 30 000 a 45 000 in modo regolare, in media 37 500 l'anno: 375 000. L'azienda A dà 19 500 euro in più (e anche al 10° anno paga 46 000 contro 45 000)."},
  {id:"ft-25", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"multipla", figura:FT.f12,
   testo:"Francesco è all'aeroporto di Atlanta e deve andare a Los Angeles. Non c'è un volo diretto e deve fare scalo in un altro aeroporto. Quale combinazione di voli è la più economica?", opzioni:["Z1 e Z5 (scalo a Chicago)", "Z2 e Z6 (scalo a Denver)", "Z3 e Z7 (scalo a Dallas)", "Z4 e Z8 (scalo a Toronto)"], giusta:1,
   spiegazione:"Chicago: 145,99 + 101,99 = 247,98. Denver: 130,49 + 71,50 = 201,99. Dallas: 171,35 + 90,99 = 262,34. Toronto: 200,01 + 50,00 = 250,01. La più economica passa da Denver."},
  {id:"ft-26", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"multipla", figura:FT.f13,
   testo:"In Zedlandia ci sono due contratti telefonici (vedi tabella). Roberta telefona meno di 2 ore al mese. Quale contratto è più economico per lei?",
   opzioni:["Il contratto A, perché ha più minuti gratis", "Il contratto B, perché l'importo fisso è più basso e 120 minuti gratis le bastano", "Il contratto A, perché di notte il minuto costa solo 1 zed", "Il contratto B, perché il minuto costa sempre 2 zed"], giusta:1,
   spiegazione:"Meno di 2 ore sono meno di 120 minuti: con tutti e due i contratti non paga minuti in più. Paga solo l'importo fisso: 15 zed con B, 20 con A."},
  {id:"ft-27", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"completa", figura:FT.f13, giuste:["140", "375"],
   testo:"Franco telefona 5 ore al mese, solo di notte. Quanto pagherebbe al mese con ciascun contratto?\nContratto A: ___ zed\nContratto B: ___ zed",
   spiegazione:"5 ore = 300 minuti. A: 300 − 180 gratis = 120 minuti a 1 zed: 20 + 120 = 140 zed. B: 300 − 120 gratis = 180 minuti a 2 zed: 15 + 360 = 375 zed."},
  {id:"ft-28", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"numero", figura:FT.f13, giusta:150, unita:"minuti",
   testo:"Daniela ha il contratto B e in un mese ha speso 75 zed. Quanti minuti ha parlato durante il mese?",
   spiegazione:"Tolto l'importo fisso: 75 − 15 = 60 zed di minuti a pagamento, cioè 60 : 2 = 30 minuti. Più i 120 gratis: 150 minuti."},
  {id:"ft-29", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"numero", figura:FT.f14, giusta:27, unita:"minuti",
   testo:"Carla ha misurato ogni 5 °C il tempo che l'acqua in un becher impiega a raffreddarsi da 95 °C a 70 °C. Quanto tempo ci mette in tutto, approssimando al minuto?",
   spiegazione:"Minuti: 2 + 3 + 4 + 6 + 9 = 24. Secondi: 10 + 19 + 48 + 55 + 43 = 175, cioè 2 minuti e 55 secondi. Totale 26 minuti e 55 secondi: circa 27 minuti. (Si può anche arrotondare ogni tempo al minuto: 2 + 3 + 5 + 7 + 10 = 27.)"},
  {id:"ft-30", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"completa", giuste:["35", "40", "80", "90", "95", "135", "130", "120"],
   testo:"Katia, Barbara e Susanna fanno un triathlon: 1 km a nuoto, 40 km in bicicletta, 15 km di corsa. Completa i tempi in minuti.\nNuoto: Barbara 25 minuti; Katia 10 minuti più di Barbara; Susanna 5 minuti più di Katia.\nKatia ___   Susanna ___\nBicicletta: Katia va a 30 km/h; Barbara impiega 10 minuti più di Katia, Susanna 15 più di Katia.\nKatia ___   Barbara ___   Susanna ___\nCorsa: Susanna va a 7,5 km/h; Barbara impiega 10 minuti più di Susanna, Katia 5 più di Barbara.\nKatia ___   Barbara ___   Susanna ___",
   spiegazione:"Nuoto: Katia 35, Susanna 40. Bicicletta: 40 km a 30 km/h sono 4/3 di ora = 80 minuti per Katia; Barbara 90, Susanna 95. Corsa: 15 km a 7,5 km/h sono 2 ore = 120 minuti per Susanna; Barbara 130, Katia 135."},
  {id:"ft-31", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"multipla",
   testo:"Nel triathlon i tempi sono stati: nuoto Katia 35, Barbara 25, Susanna 40 minuti; bicicletta Katia 80, Barbara 90, Susanna 95; corsa Katia 135, Barbara 130, Susanna 120. Chi ha vinto?", opzioni:["Katia", "Barbara", "Susanna", "Sono arrivate insieme"], giusta:1,
   spiegazione:"Tempi totali: Katia 35 + 80 + 135 = 250; Barbara 25 + 90 + 130 = 245; Susanna 40 + 95 + 120 = 255. Vince Barbara, con il tempo più basso."},
  {id:"ft-32", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"multipla", figura:FT.f16,
   testo:"La tabella riporta gli orari di arrivo di tre linee di autobus alla stessa fermata. Giovanni può prendere solo la linea C. Arriva alla fermata mentre parte l'autobus delle 13:05. Quanti altri autobus vede passare prima del successivo autobus della linea C?", opzioni:["1", "2", "3", "4"], giusta:3,
   spiegazione:"Il prossimo della linea C è alle 13:35. Prima passano 13:07 e 13:22 (linea A) e 13:10 e 13:30 (linea B): 4 autobus."},
  {id:"ft-33", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"multipla", figura:FT.f16,
   testo:"Filippo arriva alla fermata alle 13:15. Con la linea A impiega 35 minuti per arrivare a casa, con la linea C 15 minuti. Prende la linea che lo fa arrivare prima. Quale linea prende e a che ora arriva?",
   opzioni:["Linea A, alle 13:57", "Linea C, alle 13:50", "Linea A, alle 13:50", "Linea C, alle 13:35"], giusta:1,
   spiegazione:"Linea A: il primo autobus dopo le 13:15 è alle 13:22, arriva alle 13:57. Linea C: autobus alle 13:35, arriva alle 13:50. Conviene la C."},
  {id:"ft-34", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"multipla",
   testo:"Due candele alte 30 cm vengono accese. La candela A si accorcia di 0,5 cm ogni 3 minuti, la candela B di 0,5 cm ogni minuto. Di quanto si saranno accorciate dopo 10 minuti?",
   opzioni:["A: circa 1,6 cm; B: 5 cm", "A: circa 3 cm; B: 1 cm", "A: circa 15 cm; B: 10 cm", "A: circa 9 cm; B: 10 cm"], giusta:0,
   spiegazione:"B: 0,5 · 10 = 5 cm. A: in 10 minuti ci sono 10 : 3 ≈ 3,3 «gruppi» di 3 minuti, quindi 0,5 · 3,3 ≈ 1,7 cm: circa 1,6 cm."},
  {id:"ft-35", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Formule e tabelle", tipo:"multipla",
   testo:"La candela B, alta 30 cm, si accorcia di 0,5 cm ogni minuto. Quale formula esprime la sua altezza L (in cm) dopo n minuti?", opzioni:["L = 30 − 3 · n", "L = 30 − 1,5 · n", "L = 30 − n", "L = 30 − 0,5 · n"], giusta:3,
   spiegazione:"Si parte da 30 e si tolgono 0,5 cm per ogni minuto: L = 30 − 0,5 · n."},
  /* ===== Esempio di prova INVALSI 2022-2023 · 3ª media ===== */
  {id:"e23-01", classe:"3ª", ambito:"Spazio e figure", capitolo:"Prova INVALSI 2023", tipo:"multipla", figura:P23.d01,
   testo:"Osserva il triangolo rettangolo ABC. I punti A e C stanno sulla semiretta r. È vero che l'ampiezza dell'angolo α è 135°? Indica la sola argomentazione che giustifica la risposta corretta.",
   opzioni:["Sì, perché la somma delle ampiezze degli angoli esterni di un triangolo è sempre 360°", "Sì, perché la somma di 135° e 45° è 180°", "No, perché ABC è un triangolo rettangolo", "No, perché in ABC l'angolo in A è di 45°, minore di 90°"], giusta:1,
   spiegazione:"α e l'angolo di 45° in A stanno sulla stessa retta: sono adiacenti e supplementari, quindi α = 180° − 45° = 135°. La A dice una cosa vera, ma non spiega perché α sia 135°."},
  {id:"e23-02", classe:"3ª", ambito:"Spazio e figure", capitolo:"Prova INVALSI 2023", tipo:"multipla", figura:P23.d02,
   testo:"Il righello in figura misura sia in centimetri sia in pollici. Il segmento AB è lungo 5 cm. Qual è la lunghezza in pollici del segmento AB?", opzioni:["Circa 2", "Circa 4", "Circa 5 e 1/2", "Circa 7 e 1/2"], giusta:0,
   spiegazione:"Sulla scala dei pollici A corrisponde a circa 5 e 1/2 e B a circa 7 e 1/2: la differenza è circa 2 pollici. (1 pollice = 2,54 cm, e 5 : 2,54 ≈ 2.) Le risposte 5 e 1/2 e 7 e 1/2 sono le posizioni degli estremi, non la lunghezza."},
  {id:"e23-03", classe:"3ª", ambito:"Spazio e figure", capitolo:"Prova INVALSI 2023", tipo:"vf", figura:P23.d03,
   testo:"Osserva questo esagono regolare e le sue diagonali. Indica se ciascuna affermazione è vera (V) o falsa (F).",
   righe:[{t:"Da ogni vertice escono 3 diagonali", v:true}, {t:"L'esagono ha 6 diagonali", v:false}, {t:"Ogni diagonale interseca altre 3 diagonali", v:false}, {t:"Tutte le diagonali hanno uno stesso punto in comune", v:false}],
   spiegazione:"Da ogni vertice partono diagonali verso i 3 vertici non vicini. In tutto sono 6 · 3 : 2 = 9. Le diagonali corte ne incrociano 3, ma quelle lunghe (che passano per il centro) ne incrociano 4. Solo le 3 diagonali lunghe passano per il centro."},
  {id:"e23-04", classe:"3ª", ambito:"Spazio e figure", capitolo:"Prova INVALSI 2023", tipo:"multipla", figura:P23.d04,
   testo:"Se fai scorrere la squadra lungo il righello nel verso della freccia, tenendo fermo il righello, quali rette puoi disegnare lungo il lato della squadra appoggiato sulla retta a?",
   opzioni:["Solo rette parallele alla retta a", "Solo rette perpendicolari alla retta a", "Rette incidenti alla retta a e non perpendicolari", "Rette sia perpendicolari sia parallele alla retta a"], giusta:0,
   spiegazione:"Scorrendo lungo il righello fermo, la squadra si sposta senza ruotare: il suo lato resta sempre nella stessa direzione della retta a. Così si disegnano rette parallele alla retta a: è il modo classico per tracciare le parallele con squadra e righello."},
  {id:"e23-05", classe:"3ª", ambito:"Spazio e figure", capitolo:"Prova INVALSI 2023", tipo:"multipla", figura:P23.d05,
   testo:"L'immagine mostra tre quadrati, un triangolo rettangolo, un arco di circonferenza di centro C con raggio uguale al lato dei quadrati bianchi e una parte grigia. Un cateto del triangolo è lungo 4 metri. Completa: il lato del quadrato ABCD ha la stessa lunghezza…",
   opzioni:["dell'ipotenusa del triangolo rettangolo", "del cateto maggiore del triangolo rettangolo", "del diametro del cerchio", "del doppio del cateto minore"], giusta:0,
   spiegazione:"Il lato BC del quadrato ABCD è il lato opposto all'angolo retto del triangolo: è la sua ipotenusa."},
  {id:"e23-06", classe:"3ª", ambito:"Spazio e figure", capitolo:"Prova INVALSI 2023", tipo:"numero", figura:P23.d05, giusta:16, unita:"m^2",
   testo:"Nella stessa figura, qual è l'area della parte grigia?",
   spiegazione:"La parte grigia è il quadrato ABCD meno il quadrato bianco: L² − s². L è l'ipotenusa e s (il lato dei quadrati bianchi) è l'altro cateto del triangolo, quindi per il teorema di Pitagora L² − s² = 4² = 16 m². Non serve conoscere L e s."},
  {id:"e23-07", classe:"3ª", ambito:"Spazio e figure", capitolo:"Prova INVALSI 2023", tipo:"numero", figura:P23.d06, giusta:8, unita:"confezioni",
   testo:"La figura mostra due confezioni di cereali a forma di parallelepipedo, entrambe piene. Quante confezioni singole devo comprare per avere la stessa quantità di cereali della confezione famiglia?",
   spiegazione:"Singola: 10 · 5 · 3 = 150 cm³. Famiglia: 20 · 10 · 6 = 1200 cm³. 1200 : 150 = 8. (Ogni misura è il doppio: il volume diventa 2 · 2 · 2 = 8 volte.)"},
  {id:"e23-08", classe:"3ª", ambito:"Spazio e figure", capitolo:"Prova INVALSI 2023", tipo:"multipla", figura:P23.d07,
   testo:"Osserva la figura: i quadretti hanno il lato di 1 cm. Qual è l'area del triangolo ABC?", opzioni:["11 cm^2", "12 cm^2", "22 cm^2", "24 cm^2"], giusta:1,
   spiegazione:"Base AB = 8 quadretti = 8 cm; l'altezza è la distanza di C dalla retta AB: 3 cm. Area = 8 · 3 : 2 = 12 cm². L'arco non serve."},
  {id:"e23-09", classe:"3ª", ambito:"Numeri", capitolo:"Prova INVALSI 2023", tipo:"numero", giusta:60, unita:"alunni",
   testo:"Due classi si riuniscono in palestra. La professoressa chiede di disporsi in file parallele, tutte con lo stesso numero di alunni. Marco vede 3 compagni alla sua sinistra e 2 alla sua destra, 4 davanti a sé e 5 dietro di sé. Quanti sono gli alunni in palestra?",
   spiegazione:"Nella fila di Marco: 3 + 1 + 2 = 6 alunni. Le file sono 4 + 1 + 5 = 10. In tutto 6 · 10 = 60 alunni (non bisogna dimenticare Marco)."},
  {id:"e23-10", classe:"3ª", ambito:"Numeri", capitolo:"Prova INVALSI 2023", tipo:"multipla",
   testo:"Il successivo di un numero naturale a è sempre minore del doppio di a? Indica la sola argomentazione che giustifica la risposta corretta.",
   opzioni:["Sì, perché il successivo di a si ottiene aggiungendo 1 e il doppio di a moltiplicando a per 2", "Sì, perché se a = 3 il successivo di a è minore del doppio di a", "No, perché a è sempre minore del suo successivo", "No, perché se a = 1 il successivo di a è uguale al doppio di a"], giusta:3,
   spiegazione:"Per dire «non sempre» basta un controesempio: con a = 1 il successivo è 2 e il doppio è 2, uguali. Un solo esempio che funziona (a = 3) invece non basta a dire «sempre»."},
  {id:"e23-11", classe:"3ª", ambito:"Numeri", capitolo:"Prova INVALSI 2023", tipo:"multipla",
   testo:"Il numero 1000^100 è uguale a:", opzioni:["10^100000", "10^103", "10⁶", "10^300"], giusta:3,
   spiegazione:"1000 = 10³, quindi 1000¹⁰⁰ = (10³)¹⁰⁰ = 10³⁰⁰: gli esponenti si moltiplicano."},
  {id:"e23-12", classe:"3ª", ambito:"Numeri", capitolo:"Prova INVALSI 2023", tipo:"multipla",
   testo:"A dicembre un paio di scarpe costava 115 euro. A febbraio, con i saldi, è stato scontato del 30%. L'ultimo giorno di saldi il prezzo scontato subisce un ulteriore sconto del 40%. Qual è il prezzo l'ultimo giorno di saldi?", opzioni:["69 euro", "34,50 euro", "48,30 euro", "80,50 euro"], giusta:2,
   spiegazione:"Dopo il 30% di sconto resta il 70%: 115 · 0,7 = 80,50. Poi resta il 60% di questo prezzo: 80,50 · 0,6 = 48,30 euro. Non è uno sconto del 70%: il secondo sconto si calcola sul prezzo già scontato."},
  {id:"e23-13", classe:"3ª", ambito:"Numeri", capitolo:"Prova INVALSI 2023", tipo:"numero", giusta:30, unita:"centesimi",
   testo:"Nel negozio A i cachi costano 4 € al kg: Giulia prende una confezione di tre cachi, la pesa (0,800 kg) e paga. Nel negozio B c'è il cartello: «Cachi 3,50 € la confezione (800 g)». Quanto ha risparmiato Giulia comprando i cachi nel negozio A?",
   spiegazione:"Negozio A: 4 · 0,8 = 3,20 €. Negozio B: 3,50 €. Ha risparmiato 3,50 − 3,20 = 0,30 €, cioè 30 centesimi."},
  {id:"e23-14", classe:"3ª", ambito:"Numeri", capitolo:"Prova INVALSI 2023", tipo:"completa", figura:P23.d13, giuste:["0,289", "0,30", "0,305", "0,313"],
   testo:"Osserva la retta dei numeri. Per ogni posizione indicata dalla freccia scrivi il numero corrispondente, scegliendolo tra 0,289; 0,34; 0,313; 0,305; 0,28; 0,30 (non tutti servono).\nPosizione a: ___\nPosizione b: ___\nPosizione c: ___\nPosizione d: ___",
   spiegazione:"Tra 0,29 e 0,31 ci sono 20 tacche: ogni tacca vale un millesimo. a è una tacca prima di 0,29: 0,289. b è a metà: 0,300. c è 5 tacche dopo: 0,305. d è 3 tacche dopo 0,31: 0,313."},
  {id:"e23-15", classe:"3ª", ambito:"Numeri", capitolo:"Prova INVALSI 2023", tipo:"multipla", figura:P23.d14,
   testo:"Osserva la retta dei numeri. Quale numero corrisponde alla posizione del punto A? (Meglio senza calcolatrice.)", opzioni:["1", "10", "10^2", "10^3"], giusta:3,
   spiegazione:"Da 0 a 10⁴ = 10 000 ci sono 10 parti uguali: ognuna vale 1000 = 10³. A è sulla prima tacca."},
  {id:"e23-16", classe:"3ª", ambito:"Numeri", capitolo:"Prova INVALSI 2023", tipo:"vf", figura:P23.d14,
   testo:"Quali di questi numeri si possono posizionare nella porzione di retta che vedi (da 0 a 10⁴)? Indica V se si può, F se non si può.",
   righe:[{t:"9 · 10³", v:true}, {t:"3 000", v:true}, {t:"40 000", v:false}, {t:"2 · 10⁴", v:false}],
   spiegazione:"La retta arriva a 10⁴ = 10 000. 9 · 10³ = 9 000 e 3 000 ci stanno; 40 000 e 2 · 10⁴ = 20 000 sono più grandi di 10 000."},
  {id:"e23-17", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Prova INVALSI 2023", tipo:"completa", figura:P23.d15, giuste:["2,6", "4,1", "2,8", "1,6"],
   testo:"Il grafico mostra y = x² e y = x³ e serve a stimare alcune operazioni: per esempio, per 1,8³ si parte da 1,8 sull'asse x e si legge sulla curva y = x³ circa 5,8. Stima con il grafico (un solo decimale):\n1,6² ≈ ___\n1,6³ ≈ ___\n√8 ≈ ___\n∛4 ≈ ___",
   spiegazione:"1,6² e 1,6³: parti da 1,6 sull'asse x e leggi sulle due curve, 2,6 e 4,1. √8 è il numero il cui quadrato è 8: parti da 8 sull'asse y e scendi dalla curva y = x², arrivi a circa 2,8. ∛4: parti da 4 sull'asse y e scendi dalla curva y = x³, circa 1,6."},
  {id:"e23-18", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Prova INVALSI 2023", tipo:"multipla", figura:P23.d15,
   testo:"Confronta x² e x³ per i valori di x indicati. Quale serie di simboli è corretta?\nx = 0,67   x = 1   x = 1,86   x = 0",
   opzioni:["x² > x³ · x² = x³ · x² < x³ · x² = x³", "x² < x³ · x² = x³ · x² > x³ · x² = x³", "x² > x³ · x² > x³ · x² < x³ · x² = x³", "x² < x³ · x² = x³ · x² < x³ · x² < x³"], giusta:0,
   spiegazione:"Tra 0 e 1 la curva di x² sta sopra quella di x³ (moltiplicare per un numero minore di 1 rimpicciolisce): per 0,67 x² > x³. Per x = 1 e x = 0 sono uguali (1 e 0). Dopo 1 x³ cresce più in fretta: per 1,86 x² < x³."},
  {id:"e23-19", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Prova INVALSI 2023", tipo:"multipla",
   testo:"La formula P = (D : R) · 100 dà la percentuale P di rifiuti della raccolta differenziata, dove D è la quantità di rifiuti differenziati e R la quantità totale di rifiuti prodotti. Quale formula permette di trovare R conoscendo D e P?", opzioni:["R = (P : D) · 100", "R = (D : P) · 100", "R = D : (P · 100)", "R = (D · P) : 100"], giusta:1,
   spiegazione:"Da P = D · 100 : R si ricava P · R = D · 100, cioè R = D · 100 : P. Prova con numeri: D = 30, R = 120 dà P = 25; e (30 : 25) · 100 = 120."},
  {id:"e23-20", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Prova INVALSI 2023", tipo:"numero", figura:P23.d17, giusta:44, unita:"quadretti bianchi",
   testo:"Queste sono le prime tre figure di una sequenza: ogni figura è un quadrato grigio circondato da una cornice di quadretti bianchi. Nella figura 10 il quadrato grigio è formato da 100 quadretti. Quanti sono i quadretti bianchi della sua cornice?",
   spiegazione:"Le cornici hanno 8, 12, 16 quadretti: 4 in più ogni volta, cioè 4n + 4. Per n = 10: 44. Oppure: il quadrato esterno è 12 × 12 = 144, meno i 100 grigi = 44."},
  {id:"e23-21", classe:"3ª", ambito:"Relazioni e funzioni", capitolo:"Prova INVALSI 2023", tipo:"multipla", figura:P23.d17,
   testo:"Quale formula esprime il numero dei quadretti bianchi B della cornice della figura n della sequenza?", opzioni:["B = 4(n + 1)", "B = 2(n + 1)", "B = n^2 + 2", "B = n^2 + 4"], giusta:0,
   spiegazione:"La cornice ha 4 lati da n quadretti più i 4 angoli: 4n + 4 = 4(n + 1). Prova: n = 1 → 8, n = 2 → 12, n = 3 → 16."},
  {id:"e23-22", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Prova INVALSI 2023", tipo:"vf", figura:P23.d18,
   testo:"La tabella riporta i rifiuti prodotti e smaltiti in discarica nelle regioni del Nord Italia nel 2011, in migliaia di tonnellate. Indica se ciascuna affermazione è vera (V) o falsa (F).",
   righe:[{t:"In Valle d'Aosta sono state prodotte 78 000 tonnellate di rifiuti", v:true}, {t:"In Liguria più della metà dei rifiuti prodotti è stata smaltita in discarica", v:true},
     {t:"In Lombardia e in Friuli-Venezia Giulia è stato prodotto complessivamente il 50% dei rifiuti del Nord Italia", v:false}, {t:"Nel Nord Italia sono stati smaltiti in discarica più di 3 milioni di tonnellate di rifiuti", v:true}],
   spiegazione:"78 migliaia = 78 000 tonnellate. Liguria: 714 su 962, più della metà (481). Lombardia + Friuli: 4824 + 575 = 5399 su 14 345, circa il 38%. In discarica: 3241 migliaia, cioè più di 3 milioni di tonnellate."},
  {id:"e23-23", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Prova INVALSI 2023", tipo:"multipla", figura:P23.d18b,
   testo:"Il grafico rappresenta la produzione e lo smaltimento in discarica dei rifiuti in due regioni del Nord Italia. In base ai dati della tabella (Piemonte 2160 e 910; Veneto 2305 e 318; Emilia-Romagna 2919 e 727; Lombardia 4824 e 322), quali sono le due regioni del grafico?",
   opzioni:["Regione 1 Piemonte, Regione 2 Veneto", "Regione 1 Veneto, Regione 2 Piemonte", "Regione 1 Piemonte, Regione 2 Emilia-Romagna", "Regione 1 Emilia-Romagna, Regione 2 Lombardia"], giusta:0,
   spiegazione:"Regione 1: circa 2150 prodotti e 900 in discarica, è il Piemonte (2160 e 910). Regione 2: circa 2300 prodotti e poco più di 300 in discarica, è il Veneto (2305 e 318)."},
  {id:"e23-24", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Prova INVALSI 2023", tipo:"multipla", figura:P23.d18,
   testo:"Nel 2011 i rifiuti smaltiti in discarica nel Nord Italia (3241 migliaia di tonnellate) sono stati circa il 25% di quelli smaltiti in discarica in tutta Italia. Quante migliaia di tonnellate circa sono state smaltite in discarica in tutta Italia?", opzioni:["Circa 2 400", "Circa 13 000", "Circa 3 600", "Circa 10 000"], giusta:1,
   spiegazione:"Il 25% è un quarto: il totale è 4 volte tanto. 3241 · 4 ≈ 12 964, cioè circa 13 000 migliaia di tonnellate."},
  {id:"e23-25", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Prova INVALSI 2023", tipo:"multipla", figura:P23.d19,
   testo:"Un Istituto Comprensivo ha una scuola primaria e una scuola secondaria di I grado. Le tabelle mostrano le percentuali di docenti laureati e diplomati. Con questi dati si può calcolare la percentuale di docenti diplomati dell'intero Istituto? Indica la sola argomentazione corretta.",
   opzioni:["Sì, perché basta fare la somma di 53,8 e 4,2", "Sì, perché basta fare la media delle due percentuali, cioè (53,8 + 4,2) : 2", "No, perché bisogna conoscere il numero totale di docenti diplomati dell'intero Istituto", "No, perché bisogna conoscere il numero di docenti nella primaria e nella secondaria"], giusta:3,
   spiegazione:"Le percentuali sono calcolate su totali diversi: per unirle bisogna sapere quanti docenti ci sono in ciascuna scuola. La media semplice va bene solo se le due scuole hanno lo stesso numero di docenti."},
  {id:"e23-26", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Prova INVALSI 2023", tipo:"multipla", figura:P23.d20,
   testo:"Sofia ha 10 confezioni di caramelle; in media ogni confezione ne contiene 41. La tabella mostra quante caramelle ci sono in 9 confezioni. Quante caramelle contiene la decima confezione?", opzioni:["40", "41", "42", "43"], giusta:2,
   spiegazione:"In tutto le caramelle sono 10 · 41 = 410. Nelle 9 confezioni: 39 · 3 + 40 · 2 + 41 + 42 + 44 · 2 = 368. Nella decima: 410 − 368 = 42."},
  {id:"e23-27", classe:"3ª", ambito:"Dati e previsioni", capitolo:"Prova INVALSI 2023", tipo:"multipla",
   testo:"Giovanni lancia due dadi non truccati. Afferma che la probabilità che escano due numeri pari è la stessa che escano un numero pari e uno dispari. Ha ragione? Indica la sola argomentazione corretta.",
   opzioni:["Ha ragione, perché su ciascun dado ci sono tre numeri pari e tre dispari", "Ha ragione, perché la probabilità che escano un pari e un dispari è ½", "Non ha ragione, perché la probabilità che escano due pari è la stessa che escano due dispari", "Non ha ragione, perché la probabilità che escano due pari è la metà di quella che escano un pari e un dispari"], giusta:3,
   spiegazione:"Due pari: 3 · 3 = 9 casi su 36, cioè 1/4. Un pari e un dispari: pari-dispari o dispari-pari, 9 + 9 = 18 casi, cioè 1/2. 1/4 è la metà di 1/2. La C dice una cosa vera, ma non risponde a quello che afferma Giovanni."}
];
