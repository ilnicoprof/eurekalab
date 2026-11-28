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
   spiegazione:"Si fa la prova al contrario: 12 · (−6) = −72. Infatti (−72) : (−6) = +12."},
  /* ===== Circonferenza e cerchio · 3ª media (simulazione da www.giuseppestablum.it) ===== */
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
   spiegazione:"Se il piede è 1/7 dell'altezza, l'altezza è 7 volte il piede: 24 · 7 = 168 cm."}
];
