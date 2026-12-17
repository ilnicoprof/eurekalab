/* ===== Esercitazioni interattive: le schede del prof da svolgere sul sito =====
   Motore comune. La pagina dell'esercitazione definisce prima di questo file:
     const ESERCITAZIONE = {
       id:"relativi", titolo:"I numeri relativi", classe:"3ª", materia:"Matematica", segno:true,
       livelli:[{id:"recupero", nome:"Recupero", descr:"…",
         esercizi:[{titolo:"La retta dei numeri", testo:"…", figura:"<svg…>", nota:"Ricorda: …",
           domande:[ …vedi sotto… ]}]}]
     };
   Tipi di domanda:
     {tipo:"numero",  d:"(+5) + (−8) =", giusta:-3, unita:"°C", spiega:"…"}
     {tipo:"numeri",  d:"Ordina…", giuste:[-7,-3,2,6], sep:"<", inizio:"−120", unita:"m", ordinato:true|false}
                      (più caselle: tutte giuste = 1 punto; con etichette:["A =", …] ogni casella ha la sua scritta e vale 1 punto; ordinato:false = l'ordine non conta, es. «i due numeri sono…»)
     {tipo:"scelta",  d:"…", opzioni:["…"], giusta:1}   (chip:true = opzioni corte come pulsantini, es. «<» «>»)
     {tipo:"vf",      d:"affermazione", giusta:true|false}
     {tipo:"tabella", d:"…", colonne:["Città", …], righe:[["Milano", "−4 °C", {n:10}], …], unita:"°C"}   ({n:…} = casella, 1 punto ciascuna; {n:7, senzaSegno:true} = mostrata senza +; senza colonne = tabella senza intestazione)
     {tipo:"aperta",  d:"Spiega perché…", soluzione:"…"}   (l'alunno confronta con la soluzione e si autovaluta)
   Ogni domanda può avere spiega:"…" (si vede dopo il controllo).
   senzaSegno:true su una domanda = quella risposta si mostra senza + (es. «9 piani», «15 m»).
   tol:0.1 su una domanda «numero» = accetta anche i valori vicini (risultati approssimati, es. con π ≈ 3,14).
   aiuto:"…" = il consiglio sotto il titolo del foglio (come scrivere le risposte).
   segno:true = le risposte giuste si mostrano con il segno (+5, −3); l'alunno può scrivere 5 o +5, -3 o −3.
   Correzione «subito» (esercizio per esercizio) o «alla fine». Niente viene inviato: l'ultimo punteggio resta solo su questo dispositivo. */
(() => {
"use strict";
const DATI = window.ESERCITAZIONE || (typeof ESERCITAZIONE !== "undefined" ? ESERCITAZIONE : null);
if(!DATI){ document.body.textContent = "Mancano gli esercizi."; return; }

const K = "eurekalab:esercitazione:" + DATI.id;
const leggi = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const scrivi = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;"}[c]));
/* in STAMPATO MAIUSCOLO le lettere della matematica restano minuscole (2a, x², 4ab, «di x»): le chiudo in .nomaiusc */
const VAR = /^[abhlmnpxy]+$/, PAROLE = new Set(["ha", "la", "al", "ma", "pa", "ah", "nel"]);
const OPER = /[+\-−·:=×()/²³<>→]/;
const matematica = h => h.replace(/(^|[^\p{L}&#;])([0-9]*[a-z][a-z²³⁴⁵⁶]*)(?=$|[^\p{L}])/gu, (m, pre, tok, pos, tutto) => {
  const dopo = tutto.slice(pos + m.length).replace(/^\s+/, "")[0] || "", prima = tutto.slice(0, pos + pre.length).replace(/\s+$/, "").slice(-1);
  const resto = tutto.slice(pos + m.length);
  if(/^['’]|^&#39;/.test(resto)) return m;
  const ok = /[0-9²³⁴⁵⁶]/.test(tok) || (VAR.test(tok) && !PAROLE.has(tok) && (tok.length > 1 && tok.length < 4 || (tok.length === 1 && tok !== "a")
    || /^[0-9]/.test(resto) || OPER.test(dopo) || OPER.test(prima) || dopo === "" || /[.,;:?!…»]/.test(dopo) || /^\s+(e\s+[abhlmnpxy]\b|metri|cm|m\b)/.test(resto)));
  return ok ? `${pre}<span class="nomaiusc">${tok}</span>` : m;
});
const testo = s => matematica(esc(s).replace(/\^2/g, "²").replace(/\^3/g, "³")).replace(/\n/g, "<br>");
const LETTERE = "ABCDEFGH";

/* ---------- stile ---------- */
const css = document.createElement("style");
css.textContent = `
:root{
  --paper:#FBFCFF; --grid:#D9E4F2; --ink:#1E2A44; --ink-soft:#56627A; --card:#FFFFFF; --line:#C9D5E6; --pill:#F1F5FB;
  --accent:#2F6FDE; --accent-ink:#FFFFFF; --marker:#FFE066; --giallo:#FFD966; --giallo-ink:#5A4300;
  --errore:#C2410C; --errore-bg:#FDE7DC; --ok:#0B6B3F; --ok-bg:#D7F5E5; --viola:#7C5CD6;
  --f-display:"Baloo 2","Trebuchet MS",system-ui,sans-serif; --f-body:"Nunito",system-ui,-apple-system,"Segoe UI",sans-serif;
  --f-hand:"Patrick Hand","Comic Sans MS","Chalkboard SE",cursive; --f-mono:"Courier New",ui-monospace,Menlo,monospace}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){
  --paper:#141B2B; --grid:#212C42; --ink:#EEF2FA; --ink-soft:#A6B1C7; --card:#1B2438; --line:#2E3A55; --pill:#232E46;
  --accent:#7FB0FF; --accent-ink:#0B1A33; --marker:#6B5A12; --giallo:#E8C24F; --errore:#FF9466; --errore-bg:#4A2416; --ok:#7FE0AE; --ok-bg:#163A2A; --viola:#B9A4FF;
  color-scheme:dark}}
:root[data-theme="dark"]{
  --paper:#141B2B; --grid:#212C42; --ink:#EEF2FA; --ink-soft:#A6B1C7; --card:#1B2438; --line:#2E3A55; --pill:#232E46;
  --accent:#7FB0FF; --accent-ink:#0B1A33; --marker:#6B5A12; --giallo:#E8C24F; --errore:#FF9466; --errore-bg:#4A2416; --ok:#7FE0AE; --ok-bg:#163A2A; --viola:#B9A4FF;
  color-scheme:dark}
*{box-sizing:border-box}
[hidden]{display:none!important}
body{margin:0;color:var(--ink);font-family:var(--f-body);font-size:16px;line-height:1.5;background-color:var(--paper);
  background-image:linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px);background-size:22px 22px}
#esercitazione{max-width:820px;margin:0 auto;padding-block:20px 80px;display:grid;gap:18px;
  padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
#esercitazione>*{min-width:0}
button,input,textarea{font:inherit;color:inherit}
:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.torna{justify-self:start;display:inline-flex;align-items:center;gap:6px;font-weight:800;color:var(--ink);text-decoration:none;padding:6px 12px;border:2px solid var(--ink);border-radius:999px;background:var(--card)}
.torna svg{width:16px;height:16px}
h1{font-family:var(--f-display);font-weight:800;font-size:clamp(1.9rem,7vw,2.6rem);line-height:1.05;margin:0;text-wrap:balance}
h1 .hl{background:linear-gradient(transparent 58%,var(--marker) 58%,var(--marker) 92%,transparent 92%);padding:0 .12em}
.sub{margin:0;font-family:var(--f-hand);font-size:1.25rem;color:var(--ink-soft);max-width:60ch}
.etichetta{font-size:.8rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-soft)}
.scheda{background:var(--card);border:2px solid var(--ink);border-radius:18px;box-shadow:5px 5px 0 var(--ink);padding:18px;display:grid;gap:14px;min-width:0}
.scheda h2{margin:0;font-family:var(--f-display);font-size:1.35rem;line-height:1.2}
.scheda h3{margin:0;font-family:var(--f-display);font-size:1.05rem}
.nota{margin:0;color:var(--ink-soft);font-size:.92rem}
.livelli{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(210px,1fr))}
.livello{all:unset;box-sizing:border-box;cursor:pointer;display:grid;gap:4px;padding:14px;border-radius:14px;border:2px solid var(--ink);background:var(--card);box-shadow:3px 3px 0 var(--ink)}
.livello b{font-family:var(--f-display);font-size:1.25rem}
.livello span{color:var(--ink-soft);font-size:.92rem}
.livello small{font-weight:800;color:var(--ok)}
.livello:hover{transform:translateY(-1px)}
.livello:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
.livello[data-l="recupero"]{border-left:8px solid var(--ok)}
.livello[data-l="consolidamento"]{border-left:8px solid var(--accent)}
.livello[data-l="potenziamento"]{border-left:8px solid var(--viola)}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{all:unset;box-sizing:border-box;cursor:pointer;padding:6px 14px;border-radius:999px;border:2px solid var(--ink);background:var(--card);color:var(--ink);font-weight:800;font-size:.95rem}
.chip[aria-pressed="true"]{background:var(--ink);color:var(--card)}
.chip:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.btn{all:unset;box-sizing:border-box;cursor:pointer;font-family:var(--f-display);font-weight:700;font-size:1.05rem;padding:8px 18px;border-radius:12px;border:2px solid var(--ink);background:var(--card);color:var(--ink);box-shadow:3px 3px 0 var(--ink);text-align:center}
.btn:hover{transform:translateY(-1px)}
.btn:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--ink)}
.btn:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
.btn.blu{background:var(--accent);color:var(--accent-ink)}
.btn:disabled{opacity:.45;cursor:default;transform:none}
.azioni{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.es-testa{display:flex;flex-wrap:wrap;gap:8px;align-items:baseline}
.es-testa .n{font-family:var(--f-display);font-weight:800;color:var(--ink-soft)}
.es-testa .punti{margin-left:auto;font-weight:800;font-size:.95rem}
.es-testo{margin:0;max-width:65ch}
.figura{justify-self:center;max-width:100%;min-width:0;overflow-x:auto}
.figura svg{display:block;max-width:100%;height:auto}
.ricorda{margin:0;font-family:var(--f-hand);font-size:1.12rem;padding:6px 10px;border-radius:10px;background:color-mix(in srgb,var(--giallo) 30%,transparent);border:1.5px dashed var(--giallo-ink)}
.domanda{display:grid;gap:8px;padding:10px 12px;border-radius:12px;border:2px solid var(--line);background:var(--card)}
.domanda.ok{border-color:var(--ok);background:color-mix(in srgb,var(--ok-bg) 55%,var(--card))}
.domanda.no{border-color:var(--errore);background:color-mix(in srgb,var(--errore-bg) 55%,var(--card))}
.domanda .d{margin:0;font-weight:700}
.riga-in{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.campo{width:110px;font-family:var(--f-mono);font-size:1.1rem;padding:5px 8px;border-radius:10px;border:2px solid var(--ink);background:var(--card)}
.campo.corto{width:84px}
.campo.lungo{width:min(200px,100%)}
.campo.ok{border-color:var(--ok);background:var(--ok-bg)}
.campo.no{border-color:var(--errore);background:var(--errore-bg)}
.campo:disabled{opacity:1}
textarea.campo{width:100%;min-height:70px;font-family:var(--f-body);font-size:1rem}
.sep{font-weight:800;font-size:1.1rem}
.opz{display:grid;gap:6px}
.opzione{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:10px;align-items:flex-start;padding:8px 10px;border-radius:12px;border:2px solid var(--line);background:var(--card)}
.opzione .let{flex:none;width:26px;height:26px;border-radius:50%;border:2px solid var(--ink);display:grid;place-items:center;font-weight:800;font-size:.9rem}
.opzione[aria-pressed="true"]{border-color:var(--ink);background:color-mix(in srgb,var(--accent) 14%,var(--card))}
.opzione[aria-pressed="true"] .let{background:var(--ink);color:var(--card)}
.opzione.giusta{border-color:var(--ok)}
.opzione.giusta .let{background:var(--ok);border-color:var(--ok);color:#fff}
.opzione:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.opzione:disabled,.chip:disabled{cursor:default}
.tab{overflow-x:auto;min-width:0}
.tab table{border-collapse:collapse;min-width:100%}
.tab th,.tab td{padding:6px 8px;border:1.5px solid var(--line);text-align:left;vertical-align:middle;white-space:nowrap}
.tab th{font-size:.85rem;background:var(--pill)}
.esito{margin:0;font-weight:800}
.esito.ok{color:var(--ok)} .esito.no{color:var(--errore)}
.spiega{margin:0;font-family:var(--f-hand);font-size:1.1rem;padding:6px 10px;border-radius:10px;background:color-mix(in srgb,var(--giallo) 28%,transparent);border:1.5px dashed var(--giallo-ink)}
.sol{margin:0;padding:8px 10px;border-radius:10px;background:var(--pill);border:1.5px solid var(--line)}
.punteggio{display:flex;flex-wrap:wrap;gap:16px;align-items:center}
.punteggio .grande{font-family:var(--f-display);font-weight:800;font-size:2.6rem;line-height:1}
.riassunto{display:grid;gap:6px;margin:0;padding:0;list-style:none}
.riassunto li{display:flex;gap:10px;justify-content:space-between;padding:6px 10px;border-radius:10px;background:var(--pill)}
.barra-fine{position:sticky;bottom:max(10px,env(safe-area-inset-bottom,0px));z-index:4;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;
  padding:10px 14px;border-radius:14px;border:2px solid var(--ink);background:var(--card);box-shadow:3px 3px 0 var(--ink)}
.firma{position:fixed;right:max(12px,env(safe-area-inset-right,0px));bottom:max(12px,env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:8px;padding:5px 12px 5px 5px;border-radius:999px;background:var(--card);border:1.5px solid var(--line);font-size:.8rem;color:var(--ink-soft);z-index:3}
.firma img{width:26px;height:26px;border-radius:50%}
.con-barra .firma{display:none}
.livello[data-l="guidata"]{border-left:8px solid var(--giallo)}
html.guidata body{font-size:18px}
html.guidata .domanda .d,html.guidata .es-testo{font-size:1.15rem;line-height:1.6}
html.guidata .campo{font-size:1.25rem;width:130px}
html.guidata .campo.lungo{width:min(220px,100%)}
html.guidata .opzione{padding:12px 14px;font-size:1.1rem}
html.maiuscolo.guidata #esercitazione{text-transform:uppercase}
html.maiuscolo.guidata #esercitazione input,html.maiuscolo.guidata #esercitazione textarea,html.maiuscolo.guidata #esercitazione .nomaiusc{text-transform:none}
.tab th{white-space:normal;min-width:70px}
.tab td{white-space:nowrap}
@media (max-width:480px){.firma{padding:3px}.firma span{display:none}.scheda{padding:14px}
  .tab .campo{width:72px;font-size:1rem;padding:4px 6px}.tab th,.tab td{padding:5px 6px}
  .barra-fine{padding:6px 10px;gap:6px}.barra-fine .nota{font-size:.85rem}.barra-fine .btn{font-size:.95rem;padding:6px 12px}}
`;
document.head.appendChild(css);
const app = document.getElementById("esercitazione") || document.body;
document.body.insertAdjacentHTML("beforeend", `<div class="firma" aria-hidden="true"><img src="immagini/logo-mini.png" alt=""><span>Powered by <b>ilnicoprof</b></span></div>`);

/* ---------- numeri ---------- */
/* legge «+5», «5», «−3», «-3», «1,5», «-95 m», «piano +3», «11 gradi» */
const numero = v => {
  let t = String(v ?? "").replace(/−/g, "-").replace(/[–—]/g, "-").replace(/,/g, ".").replace(/[^0-9.+\-]/g, "");
  if(/^[+\-]?\d{1,3}(\.\d{3})+$/.test(t) && !/^[+\-]?0\./.test(t)) t = t.replace(/\./g, "");
  return t === "" || t === "+" || t === "-" || isNaN(+t) ? NaN : +t;
};
const uguale = (v, g) => { const x = numero(v); return !isNaN(x) && Math.abs(x - g) < 1e-9; };
/* espressioni con le lettere: «2a + 7b», «7b+2a», «2·a», «a^2», «a²», «2(x + 3)», «n : 2».
   Sono giuste se valgono come quella del prof per qualsiasi valore delle lettere (le provo con 4 serie di numeri).
   ridotta:true = deve essere anche scritta ridotta: niente parentesi né segni di per/diviso, non più termini della soluzione */
const APICI = {"⁰":0, "¹":1, "²":2, "³":3, "⁴":4, "⁵":5, "⁶":6, "⁷":7, "⁸":8, "⁹":9};
function compila(testo){
  const t = String(testo ?? "").toLowerCase().replace(/−|–|—/g, "-").replace(/[·×*⋅•]/g, "*").replace(/[:÷/]/g, "/").replace(/[\[{]/g, "(").replace(/[\]}]/g, ")").replace(/,/g, ".").replace(/\s+/g, "");
  if(!t) return null;
  const tok = []; let i = 0;
  while(i < t.length){
    const c = t[i];
    if(/[0-9.]/.test(c)){ let j = i; while(j < t.length && /[0-9.]/.test(t[j])) j++; const v = +t.slice(i, j); if(isNaN(v)) return null;
      if(tok.length && (tok[tok.length - 1].l || tok[tok.length - 1].o === ")")) tok.push({o:"^"});   /* «x2» = x², come si scrive da tastiera */
      tok.push({n:v}); i = j; }
    else if(/[a-z]/.test(c)){ tok.push({l:c}); i++; }
    else if(c in APICI){ let j = i, e = ""; while(j < t.length && t[j] in APICI){ e += APICI[t[j]]; j++; } tok.push({o:"^"}, {n:+e}); i = j; }
    else if("+-*/^()".includes(c)){ tok.push({o:c}); i++; }
    else return null;
  }
  let p = 0;
  const vede = o => tok[p] && tok[p].o === o;
  const somma = () => { let f = prodotto(); if(!f) return null; while(vede("+") || vede("-")){ const o = tok[p++].o, g = prodotto(); if(!g) return null; const a = f; f = o === "+" ? (v => a(v) + g(v)) : (v => a(v) - g(v)); } return f; };
  const inizioFattore = () => tok[p] && (tok[p].n !== undefined || tok[p].l || vede("("));
  const prodotto = () => { let f = unario(); if(!f) return null;
    while(vede("*") || vede("/") || inizioFattore()){
      const o = vede("*") || vede("/") ? tok[p++].o : "*", g = unario(); if(!g) return null; const a = f;
      f = o === "*" ? (v => a(v) * g(v)) : (v => a(v) / g(v)); }
    return f; };
  const unario = () => { if(vede("-")){ p++; const f = unario(); return f && (v => -f(v)); } if(vede("+")){ p++; return unario(); } return potenza(); };
  const potenza = () => { const b = base(); if(!b) return null; if(vede("^")){ p++; const e = vede("-") ? (p++, -1) : 1; const x = base(); if(!x) return null; return v => Math.pow(b(v), e * x(v)); } return b; };
  const base = () => { const k = tok[p]; if(!k) return null;
    if(k.n !== undefined){ p++; return () => k.n; }
    if(k.l){ p++; return v => v[k.l]; }
    if(k.o === "("){ p++; const f = somma(); if(!f || !vede(")")) return null; p++; return f; }
    return null; };
  const f = somma();
  return f && p === tok.length ? f : null;
}
const PROVE = [{}, {}, {}, {}].map((_, i) => Object.fromEntries("abcdefghijklmnopqrstuvwxyz".split("").map((l, j) => [l, [1.7, 2.3, 3.1, 0.6][i] + ((j * 7 + i * 3) % 11) / 10])));
const termini = s => String(s).replace(/−/g, "-").replace(/\s+/g, "").replace(/^[+-]/, "").split(/[+-]/).length;
function stessaEspr(risposta, giusta, ridotta){
  const f = compila(risposta), g = compila(giusta);
  if(!f || !g) return false;
  if(!PROVE.every(v => { const a = f(v), b = g(v); return isFinite(a) && Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)); })) return false;
  if(ridotta){
    const r = String(risposta).toLowerCase();
    if(/[()\[\]{}·×*⋅•:÷/]/.test(r) || termini(r) > termini(giusta)) return false;
    if(r.replace(/\^?\d+|[²³⁴⁵⁶]/g, "").split(/[+\-−\s]+/).some(m => { const l = m.replace(/[^a-z]/g, ""); return new Set(l).size < l.length; })) return false;
  }
  return true;
}
const mostra = (n, q) => { const s = String(Math.abs(n)).replace(".", ","); return n < 0 ? "−" + s : DATI.segno && !q?.senzaSegno && n > 0 ? "+" + s : s; };

/* ---------- stato ---------- */
const K_MAIUSC = "eurekalab:maiuscolo";
const leggiS = k => { try { return localStorage.getItem(k); } catch { return null; } };
const scriviS = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const S = {maiuscolo:leggiS(K_MAIUSC) === "si", livello:null, modo:"subito", r:{}, controllati:new Set(), auto:{}, consegnata:false};
const L = () => DATI.livelli.find(l => l.id === S.livello);
const guidata = () => !!L()?.guidata;
const aspetto = () => { document.documentElement.classList.toggle("guidata", guidata()); document.documentElement.classList.toggle("maiuscolo", S.maiuscolo); };
const chiave = (e, d, c = "") => `${e}.${d}${c === "" ? "" : "." + c}`;
/* punti di una domanda: la tabella vale una casella per punto, le altre 1 */
const caselle = q => q.tipo === "tabella" ? q.righe.flat().filter(c => c && typeof c === "object").length : q.tipo === "numeri" && q.etichette ? q.giuste.length : 1;
function valuta(q, e, d){
  const r = k => S.r[chiave(e, d, k)];
  if(q.tipo === "numero") return [q.tol ? Math.abs(numero(r("")) - q.giusta) <= q.tol + 1e-9 : uguale(r(""), q.giusta)];
  if(q.tipo === "espressione") return [stessaEspr(r(""), q.giusta, q.ridotta)];
  if(q.tipo === "scelta") return [r("") === q.giusta];
  if(q.tipo === "vf") return [r("") === q.giusta];
  if(q.tipo === "aperta") return [S.auto[chiave(e, d)] ?? null];
  if(q.tipo === "numeri"){
    const date = q.giuste.map((_, i) => r(i));
    if(q.etichette) return q.giuste.map((g, i) => uguale(date[i], g));
    if(q.ordinato !== false) return [q.giuste.every((g, i) => uguale(date[i], g))];
    const resto = [...q.giuste];
    return [date.every(v => { const j = resto.findIndex(g => uguale(v, g)); if(j < 0) return false; resto.splice(j, 1); return true; })];
  }
  if(q.tipo === "tabella"){ const out = []; let k = 0; q.righe.forEach(riga => riga.forEach(c => { if(c && typeof c === "object") out.push(c.e !== undefined ? stessaEspr(r(k++), c.e, c.ridotta) : uguale(r(k++), c.n)); })); return out; }
  return [false];
}
const puntiEs = (es, e) => es.domande.reduce((t, q, d) => { const v = valuta(q, e, d); t.fatti += v.filter(x => x === true).length; t.tot += v.length; t.daAuto += v.filter(x => x === null).length; return t; }, {fatti:0, tot:0, daAuto:0});

/* ---------- 1. inizio: scegli il livello ---------- */
function inizio(){
  document.body.classList.remove("con-barra");
  S.livello = null; aspetto();
  const ultimi = leggi(K) || {};
  app.innerHTML = `<a class="torna" href="index.html"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>Eureka! Lab</a>
    <header style="display:grid;gap:6px"><span class="etichetta">Esercitazione per livelli · ${esc(DATI.materia)} ${esc(DATI.classe)}</span>
      <h1>${esc(DATI.titolo)}: <span class="hl">esercitati</span></h1>
      <p class="sub">${esc(DATI.sottotitolo || "Svolgi gli esercizi qui sul sito: i calcoli lunghi falli sul quaderno, qui scrivi solo il risultato.")}</p></header>
    <section class="scheda" aria-labelledby="t-liv"><h2 id="t-liv">Scegli il livello</h2>
      <div class="livelli">${DATI.livelli.map(l => `<button class="livello" type="button" data-l="${l.id}"><b>${esc(l.nome)}</b><span>${esc(l.descr || "")}</span>
        <span>${l.esercizi.length} esercizi · ${l.esercizi.reduce((t, es) => t + es.domande.reduce((a, q) => a + caselle(q), 0), 0)} risposte</span>
        ${ultimi[l.id] ? `<small>Ultima volta: ${ultimi[l.id].fatti} su ${ultimi[l.id].tot}</small>` : ""}</button>`).join("")}</div>
      <h3>La correzione</h3>
      <div class="chips" role="group" aria-label="Quando correggere">${[["subito", "Esercizio per esercizio"], ["fine", "Tutta alla fine"]].map(([v, t]) => `<button class="chip" type="button" data-modo="${v}" aria-pressed="${S.modo === v}">${t}</button>`).join("")}</div>
      ${DATI.livelli.some(l => l.guidata) ? `<h3>Per la versione guidata</h3><div class="chips"><button class="chip" type="button" id="maiusc" aria-pressed="${S.maiuscolo}">STAMPATO MAIUSCOLO</button></div>` : ""}
      <p class="nota">${S.modo === "subito" ? "Finito un esercizio premi «Controlla»: vedi subito che cosa è giusto e perché." : "Svolgi tutto e alla fine premi «Consegna»: la correzione arriva tutta insieme, come in una verifica."}</p>
    </section>`;
  app.querySelectorAll("[data-modo]").forEach(b => b.onclick = () => { S.modo = b.dataset.modo; inizio(); app.querySelector(`[data-modo="${S.modo}"]`).focus(); });
  app.querySelector("#maiusc")?.addEventListener("click", () => { S.maiuscolo = !S.maiuscolo; scriviS(K_MAIUSC, S.maiuscolo ? "si" : "no"); inizio(); app.querySelector("#maiusc").focus(); });
  app.querySelectorAll("[data-l]").forEach(b => b.onclick = () => { S.livello = b.dataset.l; if(guidata()) S.modo = "subito"; aspetto(); S.r = {}; S.auto = {}; S.controllati = new Set(); S.consegnata = false; foglio(); scrollTo({top:0}); });
}

/* ---------- 2. il foglio degli esercizi ---------- */
const bloccato = e => S.consegnata || S.controllati.has(e);
function campo(k, e, extra = ""){
  const v = S.r[k] ?? "", fatto = bloccato(e);
  return `<input class="campo${extra}" type="text" inputmode="text" autocomplete="off" spellcheck="false" data-r="${k}" value="${esc(v)}"${fatto ? " disabled" : ""} aria-label="Risposta">`;
}
function htmlDomanda(q, e, d){
  const fatto = bloccato(e), k = chiave(e, d), v = fatto ? valuta(q, e, d) : null;
  const stato = !fatto || q.tipo === "aperta" ? "" : v.every(x => x === true) ? " ok" : " no";
  let corpo = "";
  if(q.tipo === "numero" || q.tipo === "espressione"){
    const segno = fatto ? (v[0] ? " ok" : " no") : "";
    corpo = `<div class="riga-in">${q.prima ? `<span>${testo(q.prima)}</span>` : ""}${campo(k, e, (q.tipo === "espressione" ? " lungo" : "") + segno)}${q.unita ? `<span>${esc(q.unita)}</span>` : ""}</div>`;
  }
  if(q.tipo === "numeri"){
    if(q.etichette) corpo = `<div class="riga-in">${q.giuste.map((_, i) => `<span>${testo(q.etichette[i])}</span>${campo(chiave(e, d, i), e, " corto" + (fatto ? (v[i] ? " ok" : " no") : ""))}`).join(`<span style="width:6px"></span>`)}</div>`;
    else corpo = `<div class="riga-in">${q.inizio ? `<span class="sep">${testo(q.inizio)}</span><span class="sep">${esc(q.sep || "")}</span>` : ""}${q.giuste.map((_, i) => campo(chiave(e, d, i), e, " corto" + (fatto ? (v[0] ? " ok" : " no") : ""))).join(`<span class="sep">${esc(q.sep || "")}</span>`)}${q.unita ? `<span>${esc(q.unita)}</span>` : ""}</div>`;
  }
  if(q.tipo === "scelta" || q.tipo === "vf"){
    const opzioni = q.tipo === "vf" ? [["Vero", true], ["Falso", false]] : q.opzioni.map((o, i) => [o, i]);
    corpo = `<div class="${q.tipo === "vf" || q.chip ? "chips" : "opz"}" role="group" aria-label="Scegli">${opzioni.map(([t, val], i) => {
      const scelto = S.r[k] === val, giusta = fatto && val === q.giusta;
      return q.tipo === "vf" || q.chip
        ? `<button class="chip" type="button" data-s="${k}" data-v="${val}" aria-pressed="${scelto}"${fatto ? " disabled" : ""}${giusta ? ` style="outline:3px solid var(--ok);outline-offset:1px"` : ""}>${t}</button>`
        : `<button class="opzione${giusta ? " giusta" : ""}" type="button" data-s="${k}" data-v="${val}" aria-pressed="${scelto}"${fatto ? " disabled" : ""}><span class="let">${LETTERE[i]}</span><span>${testo(t)}</span></button>`;
    }).join("")}</div>`;
  }
  if(q.tipo === "tabella"){
    let c = 0;
    corpo = `<div class="tab"><table>${q.colonne ? `<thead><tr>${q.colonne.map(t => `<th scope="col">${esc(t)}</th>`).join("")}</tr></thead>` : ""}<tbody>${q.righe.map(riga => `<tr>${riga.map(cella => {
      if(cella && typeof cella === "object"){ const i = c++; const segno = fatto ? (v[i] ? " ok" : " no") : ""; return `<td>${campo(chiave(e, d, i), e, (cella.e !== undefined ? " lungo" : " corto") + segno)}${q.unita ? ` ${esc(q.unita)}` : ""}</td>`; }
      return `<td>${testo(cella)}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  if(q.tipo === "aperta"){
    corpo = `<textarea class="campo" data-r="${k}" aria-label="La tua risposta"${fatto ? " disabled" : ""} placeholder="Scrivi qui (o sul quaderno)">${esc(S.r[k] ?? "")}</textarea>`;
  }
  /* dopo il controllo */
  let dopo = "";
  if(fatto){
    if(q.tipo === "aperta"){
      const a = S.auto[k];
      dopo = `<p class="sol"><b>Una risposta corretta:</b> ${testo(q.soluzione)}</p>
        <div class="azioni"><b>La tua risposta era giusta?</b>${[true, false].map(x => `<button class="chip" type="button" data-auto="${k}" data-v="${x}" aria-pressed="${a === x}">${x ? "Sì" : "No"}</button>`).join("")}</div>`;
    } else {
      const tutto = v.every(x => x === true);
      const giusta = q.tipo === "espressione" ? q.giusta + (q.unita ? " " + q.unita : "")
        : q.tipo === "numero" ? mostra(q.giusta, q) + (q.unita ? " " + q.unita : "")
        : q.tipo === "numeri" && q.etichette ? q.giuste.map((n, i) => q.etichette[i] + " " + mostra(n, q)).join(" · ")
        : q.tipo === "numeri" ? (q.inizio ? q.inizio + ` ${q.sep} ` : "") + q.giuste.map(n => mostra(n, q)).join(` ${q.sep || ""} `) + (q.unita ? " " + q.unita : "") + (q.ordinato === false ? " (in qualsiasi ordine)" : "")
        : q.tipo === "scelta" ? (q.chip ? "" : LETTERE[q.giusta] + ") ") + q.opzioni[q.giusta]
        : q.tipo === "vf" ? (q.giusta ? "Vero" : "Falso")
        : q.righe.flat().filter(c => c && typeof c === "object").map(c => c.e !== undefined ? c.e : mostra(c.n, c.senzaSegno ? c : q)).join(" · ");
      dopo = `<p class="esito${tutto ? " ok" : " no"}">${tutto ? "✓ Giusto" : `✗ ${q.tipo === "tabella" || q.etichette ? `${v.filter(Boolean).length} su ${v.length} giuste. ` : ""}Risposta giusta: ${testo(giusta)}`}</p>`;
    }
    if(q.spiega) dopo += `<p class="spiega">${testo(q.spiega)}</p>`;
  }
  return `<div class="domanda${stato}">${q.d ? `<p class="d">${testo(q.d)}</p>` : ""}${corpo}${dopo}</div>`;
}
function htmlEsercizio(es, e){
  const p = puntiEs(es, e), fatto = bloccato(e);
  return `<article class="scheda esercizio" id="es${e}" aria-labelledby="te${e}">
    <div class="es-testa"><span class="n">Esercizio ${e + 1}</span><h2 id="te${e}">${esc(es.titolo)}</h2>${fatto ? `<span class="punti">${p.fatti} su ${p.tot}${p.daAuto ? " (+ da autovalutare)" : ""}</span>` : ""}</div>
    ${es.testo ? `<p class="es-testo">${testo(es.testo)}</p>` : ""}
    ${es.figura ? `<div class="figura">${es.figura}</div>` : ""}
    ${es.nota ? `<p class="ricorda">${testo(es.nota)}</p>` : ""}
    ${es.domande.map((q, d) => htmlDomanda(q, e, d)).join("")}
    ${guidata() && fatto && !S.consegnata && (p.fatti < p.tot - p.daAuto) ? `<div class="azioni"><button class="btn blu" type="button" data-riprova="${e}">Riprova l'esercizio ${e + 1}</button><span class="nota">Correggi solo le caselle in rosso.</span></div>` : ""}
    ${S.modo === "subito" && !fatto ? `<div class="azioni"><button class="btn blu" type="button" data-controlla="${e}">Controlla l'esercizio ${e + 1}</button></div>` : ""}
  </article>`;
}
function totale(){ return L().esercizi.reduce((t, es, e) => { const p = puntiEs(es, e); t.fatti += p.fatti; t.tot += p.tot; t.daAuto += p.daAuto; return t; }, {fatti:0, tot:0, daAuto:0}); }
function foglio(){
  const l = L(), tutti = l.esercizi.every((_, e) => bloccato(e));
  document.body.classList.add("con-barra");
  app.innerHTML = `<a class="torna" href="#" id="cambia"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>Cambia livello</a>
    <header style="display:grid;gap:6px"><span class="etichetta">${esc(DATI.titolo)} · ${esc(l.nome)}</span>
      <h1>${esc(l.titolo || DATI.titolo)}</h1>
      <p class="sub">I calcoli lunghi falli sul quaderno: qui scrivi solo il risultato. ${esc(DATI.aiuto || "Puoi scrivere 5 oppure +5, −3 oppure -3.")}</p></header>
    ${tutti ? risultatoHtml() : ""}
    ${l.esercizi.map(htmlEsercizio).join("")}
    ${tutti ? "" : `<div class="barra-fine">${S.modo === "fine"
      ? `<span class="nota">Quando hai finito tutti gli esercizi:</span><button class="btn blu" type="button" id="consegna">Consegna e correggi</button>`
      : `<span class="nota">Esercizi controllati: ${S.controllati.size} su ${l.esercizi.length}</span><button class="btn" type="button" id="consegna">Correggi tutto</button>`}</div>`}`;
  collega();
}
function risultatoHtml(){
  const t = totale(), l = L();
  const ultimi = leggi(K) || {}; ultimi[l.id] = {fatti:t.fatti, tot:t.tot}; scrivi(K, ultimi);
  const perc = t.tot ? t.fatti / t.tot : 0;
  const frase = perc === 1 ? "Tutto giusto, complimenti!" : perc >= .8 ? "Molto bene: ripassa solo gli esercizi in rosso." : perc >= .5 ? "Ci sei quasi: rileggi le spiegazioni degli errori e riprova." : "Ripassa le regole e rifai l'esercitazione: la seconda volta va meglio.";
  return `<section class="scheda" aria-labelledby="t-ris" id="risultato"><h2 id="t-ris">Com'è andata</h2>
    <div class="punteggio"><span class="grande">${t.fatti} / ${t.tot}</span><span>${frase}${t.daAuto ? `<br>Ci sono ancora ${t.daAuto} ${t.daAuto === 1 ? "risposta" : "risposte"} da autovalutare: confrontale con la soluzione.` : ""}</span></div>
    <ul class="riassunto">${l.esercizi.map((es, e) => { const p = puntiEs(es, e); return `<li><a href="#es${e}">${e + 1}. ${esc(es.titolo)}</a><b>${p.fatti} su ${p.tot}</b></li>`; }).join("")}</ul>
    <div class="azioni"><button class="btn blu" type="button" id="rifai">Rifai questo livello</button><button class="btn" type="button" id="altro">Scegli un altro livello</button></div></section>`;
}
function ridisegna(fuoco){ const y = scrollY; foglio(); scrollTo(0, y); if(fuoco) app.querySelector(fuoco)?.focus({preventScroll:true}); }
function collega(){
  app.querySelector("#cambia")?.addEventListener("click", ev => { ev.preventDefault(); inizio(); scrollTo({top:0}); });
  app.querySelectorAll("[data-r]").forEach(inp => inp.addEventListener("input", () => { S.r[inp.dataset.r] = inp.value; }));
  app.querySelectorAll("[data-s]").forEach(b => b.addEventListener("click", () => {
    const k = b.dataset.s, raw = b.dataset.v, v = raw === "true" ? true : raw === "false" ? false : +raw;
    S.r[k] = v; app.querySelectorAll(`[data-s="${k}"]`).forEach(x => x.setAttribute("aria-pressed", x === b));
  }));
  app.querySelectorAll("[data-controlla]").forEach(b => b.addEventListener("click", () => {
    const e = +b.dataset.controlla; S.controllati.add(e);
    if(S.controllati.size === L().esercizi.length && !guidata()) S.consegnata = true;
    ridisegna(); app.querySelector(`#te${e}`)?.setAttribute("tabindex", "-1"); app.querySelector(`#te${e}`)?.focus({preventScroll:true});
  }));
  app.querySelectorAll("[data-riprova]").forEach(b => b.addEventListener("click", () => { const e = +b.dataset.riprova; S.controllati.delete(e); ridisegna(); app.querySelector(`#es${e} .no input, #es${e} .no textarea, #es${e} input.no`)?.focus(); }));
  app.querySelector("#consegna")?.addEventListener("click", () => { S.consegnata = true; foglio(); scrollTo({top:0}); app.querySelector("#t-ris")?.setAttribute("tabindex", "-1"); app.querySelector("#t-ris")?.focus({preventScroll:true}); });
  app.querySelectorAll("[data-auto]").forEach(b => b.addEventListener("click", () => { S.auto[b.dataset.auto] = b.dataset.v === "true"; ridisegna(`[data-auto="${b.dataset.auto}"][data-v="${b.dataset.v}"]`); }));
  app.querySelector("#rifai")?.addEventListener("click", () => { S.r = {}; S.auto = {}; S.controllati = new Set(); S.consegnata = false; foglio(); scrollTo({top:0}); });
  app.querySelector("#altro")?.addEventListener("click", () => { inizio(); scrollTo({top:0}); });
}

inizio();
/* per le prove automatiche */
window.__esercitazione = {S, DATI, valuta, numero, totale};
})();
