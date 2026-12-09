/* ===== Allenamento interrogazione: simulazione dell'interrogazione orale =====
   Motore comune a tutti i capitoli. La pagina del capitolo definisce prima di questo file:
     const INTERROGAZIONE = {
       id:"riproduttore", titolo:"Apparato riproduttore", classe:"3ª", materia:"Scienze",
       argomenti:[
         {titolo:"I gameti",
          piacere:["*parola chiave essenziale", "parola chiave", …],   // per l'argomento a piacere
          domande:[{d:"domanda", chiavi:["*essenziale", "normale", …], trappola:"frase sbagliata",
                    aiuto:"una traccia", r:"risposta modello"}, …]}, …]
     };
   Come funziona:
   - 4 domande: la prima è l'argomento a piacere (l'alunno sceglie un paragrafo), le altre 3 sono pescate a caso
     da argomenti diversi;
   - l'alunno risponde a voce (niente microfono: non si registra niente), poi spunta le parole chiave che ha detto;
     a coppie le spunta il compagno mentre ascolta;
   - le parole con ★ valgono doppio; in mezzo c'è una frase sbagliata (la «trappola») che non va spuntata:
     serve a leggere davvero e non spuntare tutto;
   - ogni domanda dà un voto parziale; alla fine esce una fascia indicativa («tra 7 e 8»), non un voto vero;
   - modalità guidata (per il PEI): solo le parole ★, niente trappola, testo grande, voce e maiuscolo;
   - 5ª domanda BONUS «collegamento» (se la pagina ha  collegamenti:[…]): lega due argomenti; alza la fascia di ½ se va bene,
     non la abbassa mai. Formato: {tipo:"capitolo"|"capitoli"|"materie", con:"Genetica e DNA" (per gli altri due tipi), d,
     gruppi:[{t:"titolo", chiavi:[…]}, …], ponte:"la frase che spiega il legame" (vale il triplo), trappola, correzione, aiuto, r}.
     I collegamenti con altri capitoli o altre materie escono solo se l'alunno li accende all'inizio.
   - #prof in fondo all'indirizzo: generatore di domande per il prof (pesca, spunta mentre l'alunno parla, voto indicativo).
   Niente viene inviato a nessuno: le ultime prove restano solo su questo dispositivo. */
(() => {
"use strict";
const DATI = window.INTERROGAZIONE || (typeof INTERROGAZIONE !== "undefined" ? INTERROGAZIONE : null);
if(!DATI){ document.body.textContent = "Mancano le domande dell'interrogazione."; return; }

const K_STORIA = "eurekalab:interrogazione:" + DATI.id;
const K_GUIDATA = "eurekalab:guidata", K_MAIUSC = "eurekalab:maiuscolo", K_VOCE = "eurekalab:voce", K_COPPIE = "eurekalab:interrogazione:coppie";
const K_CAPITOLI = "eurekalab:interrogazione:altri-capitoli", K_MATERIE = "eurekalab:interrogazione:altre-materie";
const leggi = k => { try { return localStorage.getItem(k); } catch { return null; } };
const scrivi = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;"}[c]));
const mescola = a => { a = [...a]; for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- impostazioni ---------- */
const imp = {
  guidata: leggi(K_GUIDATA) === "si" || location.hash === "#guidata",
  maiuscolo: leggi(K_MAIUSC) === "si",
  voce: leggi(K_VOCE) !== "no",
  coppie: leggi(K_COPPIE) === "si",
  altriCapitoli: leggi(K_CAPITOLI) === "si",
  altreMaterie: leggi(K_MATERIE) === "si"
};
if(location.hash === "#guidata") scrivi(K_GUIDATA, "si");

/* ---------- voce del dispositivo (niente viene inviato) ---------- */
const sintesi = "speechSynthesis" in window ? window.speechSynthesis : null;
let voceIt = null;
const scegliVoce = () => { if(!sintesi) return; const v = sintesi.getVoices().filter(x => /^it/i.test(x.lang)); voceIt = v.find(x => /google|alice|federica|luca|elsa/i.test(x.name)) || v[0] || null; };
if(sintesi){ scegliVoce(); sintesi.onvoiceschanged = scegliVoce; }
function parla(testo, bottone){
  if(!sintesi || !testo) return;
  sintesi.cancel();
  document.querySelectorAll(".iv-voce.parla").forEach(b => b.classList.remove("parla"));
  const u = new SpeechSynthesisUtterance(String(testo).replace(/[★✓]/g, ""));
  u.lang = "it-IT"; u.rate = .9; if(voceIt) u.voice = voceIt;
  if(bottone){ bottone.classList.add("parla"); u.onend = u.onerror = () => bottone.classList.remove("parla"); }
  sintesi.speak(u);
}
const zitto = () => { if(sintesi) sintesi.cancel(); };
const bottoneVoce = testo => sintesi ? `<button class="iv-voce" type="button" data-leggi="${esc(testo)}" aria-label="Ascolta la domanda" title="Ascolta">🔊</button>` : "";
document.addEventListener("click", e => { const b = e.target.closest("[data-leggi]"); if(b){ e.preventDefault(); parla(b.dataset.leggi, b); } });

/* ---------- stile ---------- */
const CSS = `
:root{
  --paper:#FBFCFF; --grid:#D9E4F2;
  --ink:#1E2A44; --ink-soft:#56627A; --card:#FFFFFF; --line:#C9D5E6; --pill:#F1F5FB;
  --accent:#2F6FDE; --accent-ink:#FFFFFF; --marker:#FFE066;
  --menta:#8EDDB4; --menta-ink:#0B4A2C; --ok:#0B6B3F; --ok-bg:#E3F7EC;
  --errore:#B3261E; --errore-bg:#FDE8E6; --pesca:#FFD3B5; --stella:#C98A00;
  --f-display:"Baloo 2","Trebuchet MS",system-ui,sans-serif;
  --f-body:"Nunito",system-ui,-apple-system,"Segoe UI",sans-serif;
  --f-hand:"Patrick Hand","Comic Sans MS","Chalkboard SE",cursive;
}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){
  --paper:#141B2B; --grid:#212C42;
  --ink:#EEF2FA; --ink-soft:#A6B1C7; --card:#1B2438; --line:#2E3A55; --pill:#232E46;
  --accent:#7FB0FF; --accent-ink:#0B1A33; --marker:#6B5A12;
  --menta:#3E8F68; --menta-ink:#E3F7EC; --ok:#7FE0AE; --ok-bg:#16382A;
  --errore:#FF9A90; --errore-bg:#45201D; --pesca:#6B4128; --stella:#F2C14E;
  color-scheme:dark}}
:root[data-theme="dark"]{
  --paper:#141B2B; --grid:#212C42;
  --ink:#EEF2FA; --ink-soft:#A6B1C7; --card:#1B2438; --line:#2E3A55; --pill:#232E46;
  --accent:#7FB0FF; --accent-ink:#0B1A33; --marker:#6B5A12;
  --menta:#3E8F68; --menta-ink:#E3F7EC; --ok:#7FE0AE; --ok-bg:#16382A;
  --errore:#FF9A90; --errore-bg:#45201D; --pesca:#6B4128; --stella:#F2C14E;
  color-scheme:dark}
*{box-sizing:border-box}
[hidden]{display:none!important}
body{margin:0;background:var(--paper);color:var(--ink);font-family:var(--f-body);font-size:17px;line-height:1.5;
  background-image:linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px);background-size:28px 28px}
.iv{max-width:860px;margin:0 auto;padding-block:18px 48px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));display:grid;gap:18px}
.iv h1,.iv h2,.iv h3{font-family:var(--f-display);line-height:1.15;margin:0;text-wrap:balance}
.iv h1{font-size:clamp(2rem,6vw,3rem)}
.iv h2{font-size:clamp(1.4rem,4vw,1.9rem)}
.iv h3{font-size:1.2rem}
.iv p{margin:0}
.barra{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;justify-content:space-between}
.torna{color:var(--ink);font-weight:800;text-decoration:none;border-bottom:2px solid var(--marker)}
.etichetta{font-family:var(--f-display);font-weight:700;font-size:.85rem;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-soft)}
.scheda{background:var(--card);border:2px solid var(--ink);border-radius:18px;padding:20px;box-shadow:5px 5px 0 var(--ink);display:grid;gap:14px;min-width:0}
.nota{color:var(--ink-soft)}
.mano{font-family:var(--f-hand);font-size:1.25rem}
.regole{margin:0;padding-left:1.3em;display:grid;gap:6px}
.btn{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:10px 20px;border-radius:14px;border:2px solid var(--ink);background:var(--card);color:var(--ink);font-family:var(--f-display);font-weight:800;font-size:1.1rem;box-shadow:3px 3px 0 var(--ink);text-align:center}
.btn:focus-visible,.chip:focus-visible,.arg:focus-visible,.iv-voce:focus-visible,.opz:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
.btn:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--ink)}
.btn.primo{background:var(--accent);color:var(--accent-ink)}
.btn.grande{font-size:1.3rem;min-height:58px;padding:12px 28px}
.btn[disabled]{opacity:.45;cursor:default}
.azioni{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.opzioni{display:grid;gap:10px}
.opz{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:12px;align-items:flex-start;padding:12px 14px;border-radius:14px;border:2px solid var(--line);background:var(--pill)}
.opz[aria-pressed="true"]{border-color:var(--ink);background:var(--marker)}
.opz b{font-family:var(--f-display);font-size:1.1rem}
.opz small{display:block;color:var(--ink-soft);font-size:.95rem}
.opz .sp{flex:none;width:26px;height:26px;border-radius:50%;border:2px solid var(--ink);background:var(--card);display:grid;place-items:center;font-weight:900}
.opz[aria-pressed="true"] .sp::after{content:"✓"}
/* le 4 tappe */
.tappe{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;list-style:none;margin:0;padding:0}
.tappe li{border:2px solid var(--line);border-radius:12px;padding:6px 8px;font-weight:800;font-size:.9rem;text-align:center;background:var(--card);color:var(--ink-soft);min-width:0}
.tappe li.ora{border-color:var(--ink);background:var(--marker);color:var(--ink)}
.tappe li.fatta{border-color:var(--ok);color:var(--ok)}
.tappe li span{display:block;font-family:var(--f-display);font-size:1.15rem}
/* argomento a piacere */
.argomenti{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
.arg{all:unset;box-sizing:border-box;cursor:pointer;padding:14px 16px;border-radius:14px;border:2px solid var(--ink);background:var(--card);box-shadow:3px 3px 0 var(--ink);font-family:var(--f-display);font-weight:800;font-size:1.15rem;line-height:1.2;display:flex;gap:10px;align-items:center}
.arg i{font-style:normal;flex:none;width:34px;height:34px;border-radius:50%;background:var(--menta);color:var(--menta-ink);display:grid;place-items:center;font-size:1rem}
.arg:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--ink)}
/* la domanda */
.domanda{display:flex;gap:10px;align-items:flex-start}
.domanda p{font-family:var(--f-display);font-weight:800;font-size:clamp(1.45rem,4.2vw,2.1rem);line-height:1.2;flex:1;min-width:0}
.iv-voce{all:unset;box-sizing:border-box;cursor:pointer;flex:none;display:grid;place-items:center;width:46px;height:46px;border-radius:50%;border:2px solid var(--ink);background:var(--card);font-size:1.25rem}
.iv-voce.parla{background:var(--marker)}
.aiuto{border-left:5px solid var(--marker);padding:8px 12px;background:var(--pill);border-radius:0 10px 10px 0}
.orologio{font-family:var(--f-display);font-weight:800;font-size:2.4rem;font-variant-numeric:tabular-nums;line-height:1}
.parla-ora{display:flex;flex-wrap:wrap;gap:14px 24px;align-items:center}
.onda{display:flex;gap:5px;align-items:flex-end;height:34px}
.onda i{width:7px;border-radius:4px;background:var(--accent);animation:onda 1.1s ease-in-out infinite}
.onda i:nth-child(2){animation-delay:.15s}.onda i:nth-child(3){animation-delay:.3s}.onda i:nth-child(4){animation-delay:.45s}.onda i:nth-child(5){animation-delay:.6s}
@keyframes onda{0%,100%{height:8px}50%{height:32px}}
/* parole chiave */
.chiavi{display:flex;flex-wrap:wrap;gap:10px}
.chip{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;gap:8px;align-items:center;min-height:48px;padding:8px 14px;border-radius:18px;border:2px solid var(--line);background:var(--card);font-weight:700;font-size:1.05rem;line-height:1.25;max-width:100%}
.chip .sp{flex:none;width:24px;height:24px;border-radius:50%;border:2px solid var(--ink-soft);display:grid;place-items:center;font-size:.9rem;font-weight:900}
.chip.si{border-color:var(--ok);background:var(--ok-bg)}
.chip.si .sp{border-color:var(--ok);background:var(--ok);color:var(--card)}
.chip.si .sp::after{content:"✓"}
.chip.trappola-presa{border-color:var(--errore);background:var(--errore-bg);animation:no .35s ease}
.chip.trappola-presa .sp{border-color:var(--errore);background:var(--errore);color:var(--card)}
.chip.trappola-presa .sp::after{content:"✗"}
.chip .st{color:var(--stella);font-size:1.05rem}
@keyframes no{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.legenda{font-size:.95rem;color:var(--ink-soft)}
.gruppo-chiavi{display:grid;gap:8px}
.gruppo-chiavi h4{margin:0;font-family:var(--f-display);font-size:1.05rem}
.chip.ponte{border-width:3px;border-style:dashed}
.chip.ponte.si{border-style:solid}
.carta-prof .testa-prof{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.testa-prof .n{flex:none;width:36px;height:36px;border-radius:50%;border:2px solid var(--ink);display:grid;place-items:center;font-family:var(--f-display);font-weight:800;background:var(--marker)}
.testa-prof .etichetta{flex:1;min-width:0}
.voto-prof{font-family:var(--f-display);font-weight:800;font-size:1.3rem}
.carta-prof .sotto{margin:0;font-family:var(--f-display)}
.chip.errore{border-style:dashed}
.lista-prof{display:grid;gap:18px}
.carta-prof details summary{cursor:pointer;font-weight:800}
.carta-prof details p{margin:.5em 0 0}
.riep-prof b{font-family:var(--f-display);font-size:1.8rem}
.azioni.sx{justify-content:flex-start}
.link{all:unset;cursor:pointer;color:var(--ink);text-decoration:underline;font-weight:700;padding:6px 4px}
.link:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.centro{text-align:center}
.avviso{border:2px solid var(--errore);background:var(--errore-bg);border-radius:12px;padding:10px 14px;font-weight:700}
/* voto */
.voto{display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.voto .num{font-family:var(--f-display);font-weight:800;font-size:3.2rem;line-height:1;min-width:88px;height:88px;padding:0 10px;border-radius:50%;border:3px solid var(--ink);display:grid;place-items:center;background:var(--marker)}
.risposta{border:2px dashed var(--line);border-radius:14px;padding:12px 14px;background:var(--pill)}
.mancano{margin:0;padding-left:1.2em}
/* riepilogo */
.fascia{display:grid;gap:6px;justify-items:center;text-align:center;padding:24px 16px;border-radius:20px;border:3px solid var(--ink);background:var(--menta);color:var(--menta-ink);box-shadow:5px 5px 0 var(--ink)}
.fascia b{font-family:var(--f-display);font-size:clamp(2.2rem,8vw,3.6rem);line-height:1.05}
.righe{display:grid;gap:12px}
.riga{display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:start;padding:12px 14px;border:2px solid var(--line);border-radius:14px;background:var(--card)}
.riga .n{font-family:var(--f-display);font-weight:800;font-size:1.5rem;width:56px;height:56px;border-radius:50%;border:2px solid var(--ink);display:grid;place-items:center;background:var(--pill)}
.riga div{min-width:0;display:grid;gap:4px}
.storia{margin:0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:8px}
.storia li{padding:4px 10px;border-radius:999px;background:var(--pill);border:1px solid var(--line);font-size:.95rem}
/* modalità guidata */
html.guidata body{font-size:19px;font-family:"Lexend",var(--f-body)}
html.guidata .chip,html.guidata .domanda p,html.guidata .arg{font-family:"Lexend",var(--f-body)}
html.guidata .chip{font-size:1.2rem;min-height:56px}
html.maiuscolo .iv{text-transform:uppercase}
@media (max-width:520px){
  .scheda{padding:16px}
  .tappe li{font-size:.78rem;padding:4px}
  .tappe li span{font-size:1rem}
  .voto .num{font-size:2.6rem;min-width:72px;height:72px}
}
@media (prefers-reduced-motion:reduce){.onda i,.chip.trappola-presa{animation:none}}
`;
const st = document.createElement("style"); st.textContent = CSS; document.head.append(st);
function applicaGuidata(){
  document.documentElement.classList.toggle("guidata", imp.guidata);
  document.documentElement.classList.toggle("maiuscolo", imp.guidata && imp.maiuscolo);
  if(imp.guidata && !document.querySelector("#font-lexend")){
    const l = document.createElement("link"); l.id = "font-lexend"; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Lexend:wght@400;600;800&display=swap"; document.head.append(l);
  }
}
applicaGuidata();

/* ---------- voti ---------- */
/* minuscola solo l'iniziale, e solo se la prima parola non è una sigla (DNA, IST…): nomi propri e sigle restano come sono */
const minuscolo = t => /^\p{Lu}{2}/u.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);
const PESO_ESS = 2, PESO_PONTE = 3;
const essenziale = k => k.startsWith("*") || k.startsWith("!");
const ponte = k => k.startsWith("!");
const peso = k => ponte(k) ? PESO_PONTE : k.startsWith("*") ? PESO_ESS : 1;
const testoChiave = k => k.replace(/^[*!]/, "");
const mezzi = v => { const i = Math.floor(v), h = v - i >= .5; return h ? (i ? i + "½" : "½") : String(i); };
const arrotonda = v => Math.round(v * 2) / 2;
const ESPOSIZIONE = [
  {id:"bloccato", t:"Mi sono bloccato spesso", s:"frasi a metà, tanti «ehm…»", d:-.5},
  {id:"normale", t:"Abbastanza bene", s:"con qualche pausa", d:0},
  {id:"sciolto", t:"In modo sciolto", s:"frasi complete e parole giuste", d:.5}
];
function votoDomanda(q){
  const chiavi = q.chiavi;
  const tot = chiavi.reduce((s, k) => s + peso(k), 0);
  const presi = chiavi.reduce((s, k, i) => s + (q.spunte.has(i) ? peso(k) : 0), 0);
  const penale = q.trappolaPresa ? 1 : 0;
  const frazione = Math.max(0, Math.min(1, (presi - penale) / tot));
  const espo = ESPOSIZIONE.find(e => e.id === q.esposizione)?.d || 0;
  return Math.max(3, Math.min(10, arrotonda(4 + 6 * frazione + espo)));
}
function fascia(media){
  if(media >= 9.75) return {testo:"tra 9 e 10", basso:9};
  const b = Math.floor(media);
  if(media - b < .2) return {testo:"intorno al " + b, basso:b};
  return {testo:`tra ${b} e ${b + 1}`, basso:b};
}
const commento = b => b >= 9 ? "Preparazione ottima: hai detto quasi tutto quello che serve."
  : b >= 7 ? "Buona preparazione: ripassa le parole che ti sono sfuggite e sarai pronto."
  : b >= 6 ? "Ci sei quasi: rileggi gli appunti delle domande andate peggio e riprova."
  : "Serve ancora un po' di studio: riparti dagli appunti e rifai l'allenamento.";

/* ---------- stato ---------- */
const app = document.querySelector("#interrogazione") || document.body.appendChild(Object.assign(document.createElement("main"), {id:"interrogazione"}));
app.classList.add("iv");
let S = null;       /* la prova in corso */
let tic = null;     /* l'orologio */

function nuovaProva(){
  S = {passo:0, fase:"scelta", domande:[], inizio:Date.now()};
}
function preparaDomande(argPiacere){
  const a = DATI.argomenti[argPiacere];
  const prima = {argomento:argPiacere, piacere:true, d:"Parlami di un argomento a piacere: " + minuscolo(a.titolo) + ".", dTitolo:a.titolo,
    chiavi:a.piacere, aiuto:a.aiuto || "Parti dalla definizione, poi spiega come funziona e fai un esempio.", r:a.r || "", trappola:a.trappola || null};
  /* le altre 3: argomenti diversi tra loro e dall'argomento a piacere */
  const altri = mescola(DATI.argomenti.map((_, i) => i).filter(i => i !== argPiacere)).slice(0, 3);
  const resto = altri.map(i => { const q = mescola(DATI.argomenti[i].domande)[0]; return {argomento:i, ...q}; });
  const lista = [prima, ...resto];
  /* la 5ª, bonus: un collegamento (dentro il capitolo, più quelli accesi dall'alunno) */
  const pool = (DATI.collegamenti || []).filter(c => (c.tipo || "capitolo") === "capitolo" || (c.tipo === "capitoli" && imp.altriCapitoli) || (c.tipo === "materie" && imp.altreMaterie));
  if(pool.length){
    const c = mescola(pool)[0];
    const chiavi = ["!" + c.ponte], gruppo = [-1];
    c.gruppi.forEach((g, gi) => g.chiavi.forEach(k => { chiavi.push(k); gruppo.push(gi); }));
    lista.push({...c, coll:true, chiavi, gruppo, titoliGruppi:c.gruppi.map(g => g.t)});
  }
  S.domande = lista.map(q => {
    let chiavi = [...q.chiavi], gruppo = q.gruppo ? [...q.gruppo] : null;
    if(imp.guidata){ const tieni = chiavi.map((k, i) => essenziale(k) ? i : -1).filter(i => i >= 0); if(tieni.length >= 2){ chiavi = tieni.map(i => q.chiavi[i]); if(gruppo) gruppo = tieni.map(i => q.gruppo[i]); } }
    const trappola = !imp.guidata && q.trappola ? q.trappola : null;
    /* nel collegamento la trappola va tra le parole degli argomenti, mai accanto al ponte */
    const posTrappola = trappola ? (q.coll ? 2 + Math.floor(Math.random() * (chiavi.length - 1)) : Math.floor(Math.random() * (chiavi.length + 1))) : -1;
    return {...q, chiavi, gruppo, trappola, posTrappola, spunte:new Set(), trappolaPresa:false, esposizione:null, aiutoVisto:false, secondi:0, voto:null};
  });
}

/* ---------- schermate ---------- */
const TAPPE = ["A piacere", "Domanda 2", "Domanda 3", "Domanda 4", "Bonus"];
const quante = () => S.domande.length || (DATI.collegamenti?.length ? 5 : 4);
const tappe = () => `<ol class="tappe" style="grid-template-columns:repeat(${quante()},1fr)" aria-label="Domanda ${S.passo + 1} di ${quante()}">${TAPPE.slice(0, quante()).map((t, i) =>
  `<li class="${i < S.passo ? "fatta" : i === S.passo ? "ora" : ""}"><span>${i < S.passo ? "✓" : i === 4 ? "⭐" : i + 1}</span>${t}</li>`).join("")}</ol>`;
const COLL_TIPO = {capitolo:"dentro il capitolo", capitoli:"con un altro capitolo", materie:"con un'altra materia"};
const etichetta = (q, i, corta) => q.piacere ? (corta ? "A piacere" : "Argomento a piacere")
  : q.coll ? "⭐ Collegamento bonus" + (q.con ? " · con " + esc(q.con) : "")
  : "Domanda " + (i + 1) + " · " + esc(DATI.argomenti[q.argomento].titolo);
const barra = () => `<div class="barra"><a class="torna" href="index.html">← Eureka! Lab</a><span class="etichetta">Allenamento interrogazione · ${esc(DATI.titolo)}</span></div>`;
function ferma(){ if(tic){ clearInterval(tic); tic = null; } }
function vai(html, fuoco){
  ferma(); zitto();
  app.innerHTML = barra() + html;
  const f = fuoco ? app.querySelector(fuoco) : app.querySelector("h1,h2");
  if(f){ if(!f.hasAttribute("tabindex") && !/^(BUTTON|A)$/.test(f.tagName)) f.setAttribute("tabindex", "-1"); f.focus({preventScroll:true}); }
  window.scrollTo(0, 0);
}
const leggiStoria = () => { try { return JSON.parse(leggi(K_STORIA) || "[]"); } catch { return []; } };

/* 1. inizio */
function inizio(){
  const storia = leggiStoria();
  const o = (id, on, t, s) => `<button class="opz" type="button" data-imp="${id}" aria-pressed="${on}"><span class="sp"></span><span><b>${t}</b><small>${s}</small></span></button>`;
  vai(`<header class="scheda">
      <span class="etichetta">${esc(DATI.materia)} · ${esc(DATI.classe)} media</span>
      <h1>Allenamento interrogazione</h1>
      <p class="mano">${esc(DATI.titolo)}: prova l'interrogazione prima di farla davvero.</p>
      <ol class="regole">
        <li><b>4 domande.</b> La prima è un <b>argomento a piacere</b>: lo scegli tu.</li>
        <li><b>Rispondi a voce</b>, come davanti al prof. Il dispositivo non registra niente.</li>
        <li>Quando hai finito, escono le <b>parole chiave</b>: spunta quelle che hai detto. Quelle con <span style="color:var(--stella)">★</span> sono le più importanti.</li>
        <li>Attento: in mezzo c'è <b>una frase sbagliata</b>. Non spuntarla!</li>
        ${DATI.collegamenti?.length ? `<li>Alla fine c'è una <b>domanda bonus di collegamento</b> ⭐: lega due argomenti. Se va bene alza il voto, se va male non lo abbassa.</li>` : ""}
        <li>Alla fine vedi un <b>voto indicativo</b> e che cosa ripassare.</li>
      </ol>
    </header>
    <section class="scheda" aria-labelledby="t-come">
      <h2 id="t-come">Come ti alleni?</h2>
      <div class="opzioni">
        ${o("solo", !imp.coppie, "Da solo", "Rispondi a voce, poi spunti tu le parole che hai detto.")}
        ${o("coppie", imp.coppie, "A coppie", "Un compagno ascolta, guarda le parole chiave e le spunta mentre parli.")}
        ${o("guidata", imp.guidata, "Modalità guidata", "Meno parole da spuntare, testo più grande e voce che legge le domande.")}
        ${imp.guidata ? o("maiuscolo", imp.maiuscolo, "Stampato maiuscolo", "Tutte le scritte in STAMPATO MAIUSCOLO.") : ""}
      </div>
      ${(DATI.collegamenti || []).some(c => c.tipo === "capitoli" || c.tipo === "materie") ? `<h3>Domanda bonus di collegamento</h3>
      <p class="nota">Di solito collega argomenti di questo capitolo. Accendi gli altri collegamenti solo se in classe avete già fatto quegli argomenti.</p>
      <div class="opzioni">
        ${DATI.collegamenti.some(c => c.tipo === "capitoli") ? o("capitoli", imp.altriCapitoli, "Anche con altri capitoli", "Per esempio: " + [...new Set(DATI.collegamenti.filter(c => c.tipo === "capitoli").map(c => c.con))].join(", ") + ".") : ""}
        ${DATI.collegamenti.some(c => c.tipo === "materie") ? o("materie", imp.altreMaterie, "Anche con altre materie", "Per esempio: " + [...new Set(DATI.collegamenti.filter(c => c.tipo === "materie").map(c => c.con))].join(", ") + ".") : ""}
      </div>` : ""}
      <div class="azioni"><button class="btn primo grande" type="button" id="via">Inizia l'interrogazione</button></div>
    </section>
    ${storia.length ? `<section class="scheda" aria-labelledby="t-storia"><h3 id="t-storia">Le tue ultime prove</h3>
      <ul class="storia">${storia.slice(-6).reverse().map(p => `<li>${esc(p.data)} · ${esc(p.fascia)}</li>`).join("")}</ul>
      <p class="nota">Restano solo su questo dispositivo.</p></section>` : ""}
    <p class="nota centro">Sei il prof? <a href="#prof">Generatore di domande per l'interrogazione</a></p>`, "h1");
  app.querySelectorAll("[data-imp]").forEach(b => b.addEventListener("click", () => {
    const k = b.dataset.imp;
    if(k === "solo" || k === "coppie"){ imp.coppie = k === "coppie"; scrivi(K_COPPIE, imp.coppie ? "si" : "no"); }
    else if(k === "guidata"){ imp.guidata = !imp.guidata; scrivi(K_GUIDATA, imp.guidata ? "si" : "no"); if(!imp.guidata && location.hash === "#guidata") history.replaceState(null, "", location.pathname + location.search); }
    else if(k === "maiuscolo"){ imp.maiuscolo = !imp.maiuscolo; scrivi(K_MAIUSC, imp.maiuscolo ? "si" : "no"); }
    else if(k === "capitoli"){ imp.altriCapitoli = !imp.altriCapitoli; scrivi(K_CAPITOLI, imp.altriCapitoli ? "si" : "no"); }
    else if(k === "materie"){ imp.altreMaterie = !imp.altreMaterie; scrivi(K_MATERIE, imp.altreMaterie ? "si" : "no"); }
    applicaGuidata(); inizio();
    app.querySelector(`[data-imp="${k}"]`)?.focus();
  }));
  app.querySelector("#via").addEventListener("click", () => { nuovaProva(); sceltaArgomento(); });
}

/* 2. argomento a piacere */
function sceltaArgomento(){
  vai(`${tappe()}
    <section class="scheda" aria-labelledby="t-arg">
      <div class="domanda"><h2 id="t-arg">Da che cosa vuoi partire?</h2>${bottoneVoce("Da che cosa vuoi partire? Scegli il tuo argomento a piacere.")}</div>
      <p class="nota">Scegli l'argomento che sai meglio: è il tuo biglietto da visita. Le altre tre domande saranno su argomenti diversi.</p>
      <div class="argomenti">${DATI.argomenti.map((a, i) => `<button class="arg" type="button" data-a="${i}"><i>${i + 1}</i>${esc(a.titolo)}</button>`).join("")}</div>
    </section>`);
  if(imp.guidata && imp.voce) parlaDopoTocco("Da che cosa vuoi partire? Scegli il tuo argomento a piacere.");
  app.querySelectorAll("[data-a]").forEach(b => b.addEventListener("click", () => { preparaDomande(+b.dataset.a); domanda(); }));
}
function parlaDopoTocco(t){ if(navigator.userActivation ? navigator.userActivation.hasBeenActive : true) parla(t, app.querySelector(".iv-voce")); }

/* 3. la domanda: la leggi, poi rispondi a voce */
function domanda(){
  const q = S.domande[S.passo];
  const testo = q.d;
  vai(`${tappe()}
    <section class="scheda" aria-labelledby="t-d">
      <span class="etichetta" id="t-d">${etichetta(q, S.passo)}</span>
      <div class="domanda"><p>${esc(testo)}</p>${bottoneVoce(testo)}</div>
      ${q.piacere ? `<p class="nota">Parla per almeno un minuto e mezzo: parti dalla definizione, spiega come funziona e fai un esempio.</p>` : ""}
      ${q.coll ? `<p class="nota">Domanda bonus: non elencare soltanto i due argomenti, <b>spiega che cosa li lega</b>. Se va bene alza il voto, se va male non lo abbassa.</p>` : ""}
      ${imp.coppie ? `<p class="nota"><b>A coppie:</b> leggi la domanda ad alta voce, poi passa il dispositivo al compagno che ascolta.</p>` : `<p class="nota">Pensaci qualche secondo, poi premi il pulsante e rispondi <b>ad alta voce</b>.</p>`}
      <div class="azioni"><button class="btn primo grande" type="button" id="parlo">🎙️ Inizio a rispondere</button></div>
    </section>`, ".domanda p");
  if(imp.guidata && imp.voce) parlaDopoTocco(testo);
  app.querySelector("#parlo").addEventListener("click", () => imp.coppie ? ascoltoCompagno() : rispondo());
}
function orologio(q){
  const el = () => app.querySelector(".orologio");
  const t0 = Date.now() - q.secondi * 1000;
  const scrivi = () => { q.secondi = Math.round((Date.now() - t0) / 1000); const e = el(); if(e) e.textContent = Math.floor(q.secondi / 60) + ":" + String(q.secondi % 60).padStart(2, "0"); };
  scrivi(); tic = setInterval(scrivi, 500);
}
function bloccoAiuto(q){
  return q.aiuto ? `<div><button class="btn" type="button" id="aiuto"${q.aiutoVisto ? " hidden" : ""}>💡 Mi serve un aiutino</button>
    <p class="aiuto"${q.aiutoVisto ? "" : " hidden"}><b>Aiutino:</b> ${esc(q.aiuto)}</p></div>` : "";
}
function attivaAiuto(q){
  app.querySelector("#aiuto")?.addEventListener("click", e => { q.aiutoVisto = true; e.currentTarget.hidden = true; const p = app.querySelector(".aiuto"); p.hidden = false; if(imp.guidata) parla(q.aiuto); });
}

/* 3a. da solo: parli, l'orologio scorre, le parole chiave restano nascoste */
function rispondo(){
  const q = S.domande[S.passo];
  vai(`${tappe()}
    <section class="scheda" aria-labelledby="t-r">
      <span class="etichetta" id="t-r">Stai rispondendo</span>
      <div class="domanda"><p>${esc(q.d)}</p>${bottoneVoce(q.d)}</div>
      <div class="parla-ora"><div class="onda" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
        <span class="orologio" aria-label="tempo">0:00</span>
        <span class="nota">Parla ad alta voce, con frasi complete.</span></div>
      ${bloccoAiuto(q)}
      <div class="azioni"><button class="btn primo grande" type="button" id="fatto">Ho finito: vediamo le parole chiave</button></div>
    </section>`, "#t-r");
  orologio(q); attivaAiuto(q);
  app.querySelector("#fatto").addEventListener("click", () => { ferma(); spunta(); });
}

/* 3b. a coppie: il compagno vede subito le parole e le spunta mentre ascolta */
function ascoltoCompagno(){
  const q = S.domande[S.passo];
  vai(`${tappe()}
    <section class="scheda" aria-labelledby="t-c">
      <span class="etichetta" id="t-c">Per il compagno che ascolta</span>
      <div class="domanda"><p>${esc(q.d)}</p></div>
      <div class="parla-ora"><span class="orologio" aria-label="tempo">0:00</span>
        <span class="nota">Tieni lo schermo verso di te. Tocca una parola appena il tuo compagno la dice.</span></div>
      ${bloccoChiavi(q)}
      ${bloccoAiuto(q)}
      <div class="azioni"><button class="btn primo grande" type="button" id="fatto">Ha finito di rispondere</button></div>
    </section>`, "#t-c");
  orologio(q); attivaChiavi(q); attivaAiuto(q);
  app.querySelector("#fatto").addEventListener("click", () => { ferma(); spunta(); });
}

/* 4. le parole chiave da spuntare */
function bloccoChiavi(q){
  const pezzi = q.chiavi.map((k, i) => ({k, i, g:q.gruppo ? q.gruppo[i] : 0}));
  if(q.trappola){ const vicino = pezzi[q.posTrappola - 1] || pezzi[q.posTrappola] || {g:0}; pezzi.splice(q.posTrappola, 0, {k:q.trappola, i:-1, g:vicino.g}); }
  const chip = ({k, i}) => {
    const on = i >= 0 ? q.spunte.has(i) : q.trappolaPresa;
    const cls = i < 0 ? (on ? " trappola-presa" : "") : (on ? " si" : "") + (i >= 0 && ponte(k) ? " ponte" : "");
    const segno = i >= 0 && ponte(k) ? `<span class="st" aria-label="il collegamento">🔗</span>` : i >= 0 && essenziale(k) ? `<span class="st" aria-label="importante">★</span>` : "";
    return `<button class="chip${cls}" type="button" data-k="${i}" aria-pressed="${on}"><span class="sp"></span>${segno}${esc(testoChiave(k))}</button>`;
  };
  let html;
  if(q.gruppo){
    const titoli = [{g:-1, t:"🔗 Il collegamento"}, ...q.titoliGruppi.map((t, g) => ({g, t}))];
    html = titoli.map(({g, t}) => { const qui = pezzi.filter(x => x.g === g); return qui.length ? `<div class="gruppo-chiavi"><h4>${esc(t)}</h4><div class="chiavi" role="group" aria-label="${esc(t)}">${qui.map(chip).join("")}</div></div>` : ""; }).join("");
  } else html = `<div class="chiavi" role="group" aria-label="Parole chiave da spuntare">${pezzi.map(chip).join("")}</div>`;
  return `${html}
  <p class="legenda"><span style="color:var(--stella)">★</span> parola importante: vale doppio${q.coll ? " · 🔗 il collegamento: vale il triplo" : ""}${q.trappola ? " · una di queste frasi è <b>sbagliata</b>" : ""}</p>
  <p class="avviso" id="avviso-trappola"${q.trappolaPresa ? "" : " hidden"}>Attenzione: «${esc(q.trappola || "")}» è <b>sbagliata</b>! ${esc(q.correzione || "")}</p>`;
}
function attivaChiavi(q){
  app.querySelectorAll(".chip").forEach(b => b.addEventListener("click", () => {
    const i = +b.dataset.k;
    if(i < 0){
      q.trappolaPresa = !q.trappolaPresa;
      b.classList.toggle("trappola-presa", q.trappolaPresa);
      b.setAttribute("aria-pressed", q.trappolaPresa);
      app.querySelector("#avviso-trappola").hidden = !q.trappolaPresa;
    } else {
      q.spunte.has(i) ? q.spunte.delete(i) : q.spunte.add(i);
      b.classList.toggle("si", q.spunte.has(i));
      b.setAttribute("aria-pressed", q.spunte.has(i));
    }
  }));
}
function spunta(){
  const q = S.domande[S.passo];
  const chi = imp.coppie ? "Il compagno controlla" : "Spunta le parole che hai detto";
  vai(`${tappe()}
    <section class="scheda" aria-labelledby="t-s">
      <h2 id="t-s">${chi}</h2>
      <p class="nota">${imp.coppie ? "Controlla le spunte, poi dite insieme com'è andata l'esposizione." : "Sii onesto: spunta solo quello che hai detto davvero, anche con parole tue."}</p>
      ${bloccoChiavi(q)}
      <h3>Come hai parlato?</h3>
      <div class="opzioni" role="radiogroup" aria-label="Come hai parlato">${ESPOSIZIONE.map(e =>
        `<button class="opz" type="button" role="radio" data-e="${e.id}" aria-pressed="${q.esposizione === e.id}" aria-checked="${q.esposizione === e.id}"><span class="sp"></span><span><b>${e.t}</b><small>${e.s}</small></span></button>`).join("")}</div>
      <div class="azioni"><button class="btn primo grande" type="button" id="voto"${q.esposizione ? "" : " disabled"}>Vedi il voto della domanda</button></div>
    </section>`, "#t-s");
  attivaChiavi(q);
  app.querySelectorAll("[data-e]").forEach(b => b.addEventListener("click", () => {
    q.esposizione = b.dataset.e;
    app.querySelectorAll("[data-e]").forEach(x => { const on = x === b; x.setAttribute("aria-pressed", on); x.setAttribute("aria-checked", on); });
    app.querySelector("#voto").disabled = false;
  }));
  app.querySelector("#voto").addEventListener("click", () => { q.voto = votoDomanda(q); esito(); });
}

/* 5. voto parziale e risposta modello */
function esito(){
  const q = S.domande[S.passo];
  const mancano = q.chiavi.map((k, i) => ({k, i})).filter(x => !q.spunte.has(x.i)).sort((a, b) => peso(b.k) - peso(a.k));
  const ultima = S.passo === S.domande.length - 1;
  const frase = q.voto >= 8 ? "Ottima risposta!" : q.voto >= 6 ? "Risposta sufficiente: si può completare." : "Risposta da completare: rileggi gli appunti.";
  vai(`${tappe()}
    <section class="scheda" aria-labelledby="t-e">
      <span class="etichetta">${etichetta(q, S.passo)}</span>
      <div class="voto"><span class="num" aria-label="voto ${mezzi(q.voto)}">${mezzi(q.voto)}</span>
        <div><h2 id="t-e">${frase}</h2><p class="nota">Hai detto ${q.spunte.size} parole chiave su ${q.chiavi.length}${q.secondi ? " in " + Math.floor(q.secondi / 60) + ":" + String(q.secondi % 60).padStart(2, "0") : ""}.${q.trappolaPresa ? " Hai spuntato la frase sbagliata: −1." : ""}</p></div></div>
      ${q.trappolaPresa ? `<p class="avviso">La frase «${esc(q.trappola)}» era sbagliata. ${esc(q.correzione || "")}</p>` : ""}
      ${mancano.length ? `<div><h3>Ti è sfuggito</h3><ul class="mancano">${mancano.map(x => `<li>${ponte(x.k) ? "🔗 " : essenziale(x.k) ? `<span style="color:var(--stella)">★</span> ` : ""}${esc(testoChiave(x.k))}</li>`).join("")}</ul></div>` : `<p><b>Hai detto tutte le parole chiave!</b></p>`}
      ${q.coll ? `<p class="mano">${q.voto >= 7 ? "Bonus conquistato: +½ sul voto finale!" : "Niente bonus questa volta, ma il voto non si abbassa."}</p>` : ""}
      ${q.r ? `<div class="risposta"><div class="domanda"><h3 style="flex:1">Una risposta completa</h3>${bottoneVoce(q.r)}</div><p>${esc(q.r)}</p></div>` : ""}
      <div class="azioni"><button class="btn primo grande" type="button" id="avanti">${ultima ? "Vedi il risultato" : "Prossima domanda →"}</button></div>
    </section>`, "#t-e");
  app.querySelector("#avanti").addEventListener("click", () => { if(ultima) fine(); else { S.passo++; domanda(); } });
}

/* 6. il risultato */
function fine(){
  const base = S.domande.filter(q => !q.coll), coll = S.domande.find(q => q.coll);
  const bonus = coll && coll.voto >= 7 ? .5 : 0;
  const media = Math.min(10, base.reduce((a, q) => a + q.voto, 0) / base.length + bonus);
  const f = fascia(media);
  const oggi = new Date().toLocaleDateString("it-IT", {day:"numeric", month:"short"});
  const storia = leggiStoria(); storia.push({data:oggi, fascia:f.testo}); scrivi(K_STORIA, JSON.stringify(storia.slice(-12)));
  const peggiori = base.filter(q => q.voto < 7);
  vai(`<section class="fascia" aria-labelledby="t-f">
      <span class="etichetta" style="color:inherit">Voto indicativo</span>
      <b id="t-f">${f.testo}</b>
      ${bonus ? `<span>con il bonus del collegamento ⭐</span>` : ""}
      <p>${commento(f.basso)}</p>
    </section>
    <section class="scheda" aria-labelledby="t-dom">
      <h2 id="t-dom">Le tue risposte</h2>
      <div class="righe">${S.domande.map((q, i) => `<div class="riga"><span class="n">${q.coll ? (q.voto >= 7 ? "+½" : "0") : mezzi(q.voto)}</span><div>
        <span class="etichetta">${q.coll ? etichetta(q, i) : (q.piacere ? "A piacere" : "Domanda " + (i + 1)) + " · " + esc(DATI.argomenti[q.argomento].titolo)}</span>
        <b>${esc(q.d)}</b>
        ${q.chiavi.some((k, j) => essenziale(k) && !q.spunte.has(j)) ? `<span class="nota">Da ripassare: ${q.chiavi.filter((k, j) => essenziale(k) && !q.spunte.has(j)).map(k => esc(testoChiave(k))).join(" · ")}</span>` : `<span class="nota">Tutte le parole importanti ✓</span>`}
      </div></div>`).join("")}</div>
      ${peggiori.length ? `<p class="mano">Consiglio: rileggi negli appunti ${peggiori.map(q => "«" + esc(DATI.argomenti[q.argomento].titolo) + "»").join(", ")} e rifai l'allenamento.</p>` : ""}
      <p class="nota">È solo un allenamento: il voto vero lo dà il prof, che guarda anche l'ordine del discorso, gli esempi e le domande in più.</p>
      <div class="azioni"><button class="btn primo grande" type="button" id="ancora">Nuova interrogazione</button><a class="btn" href="index.html">Torna a Eureka! Lab</a></div>
    </section>`, "#t-f");
  app.querySelector("#ancora").addEventListener("click", () => { nuovaProva(); sceltaArgomento(); });
}

/* ---------- 7. per il prof: generatore di domande (pagina.html#prof) ----------
   Il prof pesca le domande da fare in classe, spunta le parole chiave mentre l'alunno parla e vede un voto indicativo.
   Non si salva niente e non si scrivono nomi: tutto si azzera ricaricando la pagina. */
const P = {argomenti:new Set(DATI.argomenti.map((_, i) => i)), tipi:new Set(["domanda", "piacere", "capitolo"]), lista:[], usate:new Set(), giro:false};
const TIPI_PROF = [
  {id:"domanda", t:"Domande sugli argomenti"},
  {id:"piacere", t:"Argomento a piacere"},
  {id:"capitolo", t:"Collegamenti nel capitolo", se:"capitolo"},
  {id:"capitoli", t:"Collegamenti con altri capitoli", se:"capitoli"},
  {id:"materie", t:"Collegamenti con altre materie", se:"materie"}
].filter(x => !x.se || (DATI.collegamenti || []).some(c => (c.tipo || "capitolo") === x.se));
function poolProf(){
  const out = [];
  DATI.argomenti.forEach((a, ai) => {
    if(!P.argomenti.has(ai)) return;
    if(P.tipi.has("domanda")) a.domande.forEach((d, di) => out.push({k:`d${ai}.${di}`, tipo:"domanda", argomento:ai, ...d}));
    if(P.tipi.has("piacere") && a.piacere) out.push({k:`p${ai}`, tipo:"piacere", piacere:true, argomento:ai,
      d:"Parlami di un argomento a piacere: " + minuscolo(a.titolo) + ".", chiavi:a.piacere, aiuto:a.aiuto, r:a.r, trappola:a.trappola, correzione:a.correzione});
  });
  (DATI.collegamenti || []).forEach((c, ci) => {
    const t = c.tipo || "capitolo"; if(!P.tipi.has(t)) return;
    const chiavi = ["!" + c.ponte], gruppo = [-1];
    c.gruppi.forEach((g, gi) => g.chiavi.forEach(x => { chiavi.push(x); gruppo.push(gi); }));
    out.push({k:`c${ci}`, tipo:t, ...c, coll:true, chiavi, gruppo, titoliGruppi:c.gruppi.map(g => g.t)});
  });
  return out;
}
const nuovaCarta = x => ({...x, spunte:new Set(), trappolaPresa:false, esposizione:null, aperta:false});
function pescaProf(filtro = () => true){
  const tutte = poolProf().filter(filtro);
  if(!tutte.length) return null;
  let libere = tutte.filter(x => !P.usate.has(x.k) && !P.lista.some(c => c.k === x.k));
  if(!libere.length){ tutte.forEach(x => P.usate.delete(x.k)); P.giro = true; libere = tutte.filter(x => !P.lista.some(c => c.k === x.k)); if(!libere.length) libere = tutte; }
  const x = mescola(libere)[0]; P.usate.add(x.k); return nuovaCarta(x);
}
function interrogazioneProf(){
  P.lista = [];
  const args = mescola([...P.argomenti]);
  const usa = (f) => { const c = pescaProf(f); if(c) P.lista.push(c); return c; };
  const prima = P.tipi.has("piacere") ? usa(x => x.tipo === "piacere") : null;
  const fatti = new Set(prima ? [prima.argomento] : []);
  for(const a of args){ if(P.lista.filter(c => !c.coll).length >= 4) break; if(fatti.has(a)) continue;
    if(usa(x => x.tipo === "domanda" && x.argomento === a)) fatti.add(a); }
  /* pochi argomenti scelti: completa con altre domande sugli stessi argomenti */
  for(let i = 0; i < 4 && P.lista.filter(c => !c.coll).length < 4; i++){
    const c = pescaProf(x => x.tipo === "domanda" && !P.lista.some(y => y.k === x.k));
    if(!c || P.lista.some(y => y.k === c.k)) break; P.lista.push(c); }
  usa(x => x.coll);
}
const etichettaProf = c => c.coll ? "⭐ Collegamento" + (c.con ? " con " + esc(c.con) : " nel capitolo")
  : (c.piacere ? "A piacere · " : "") + esc(DATI.argomenti[c.argomento].titolo);
function cartaProf(c, n){
  const v = c.spunte.size || c.trappolaPresa ? votoDomanda(c) : null;
  const pezzi = c.chiavi.map((k, i) => ({k, i, g:c.gruppo ? c.gruppo[i] : 0}));
  const chip = ({k, i}) => `<button class="chip${c.spunte.has(i) ? " si" : ""}${ponte(k) ? " ponte" : ""}" type="button" data-c="${n}" data-k="${i}" aria-pressed="${c.spunte.has(i)}"><span class="sp"></span>${ponte(k) ? `<span class="st" aria-label="il collegamento">🔗</span>` : essenziale(k) ? `<span class="st" aria-label="importante">★</span>` : ""}${esc(testoChiave(k))}</button>`;
  const chiavi = c.gruppo
    ? [{g:-1, t:"🔗 Il collegamento"}, ...c.titoliGruppi.map((t, g) => ({g, t}))].map(({g, t}) => `<div class="gruppo-chiavi"><h4>${esc(t)}</h4><div class="chiavi">${pezzi.filter(x => x.g === g).map(chip).join("")}</div></div>`).join("")
    : `<div class="chiavi">${pezzi.map(chip).join("")}</div>`;
  return `<article class="scheda carta-prof" aria-labelledby="pc-${n}">
    <div class="testa-prof"><span class="n">${n + 1}</span><span class="etichetta">${etichettaProf(c)}</span>
      <span class="voto-prof" aria-live="polite">${v === null ? "" : c.coll ? (v >= 7 ? "bonus +½" : "niente bonus") : "≈ " + mezzi(v)}</span></div>
    <div class="domanda"><p id="pc-${n}">${esc(c.d)}</p></div>
    ${c.aiuto ? `<p class="aiuto"><b>Se si blocca:</b> ${esc(c.aiuto)}</p>` : ""}
    <h4 class="sotto">Spunta mentre risponde</h4>
    ${chiavi}
    ${c.trappola ? `<button class="chip errore${c.trappolaPresa ? " trappola-presa" : ""}" type="button" data-c="${n}" data-k="-1" aria-pressed="${c.trappolaPresa}"><span class="sp"></span>Errore tipico: «${esc(c.trappola)}»</button>
      <p class="nota">${esc(c.correzione || "")} Se lo dice, spuntalo: toglie un punto.</p>` : ""}
    <details${c.aperta ? " open" : ""} data-det="${n}"><summary>Risposta completa</summary><p>${esc(c.r || "")}</p></details>
    <div class="azioni"><button class="btn" type="button" data-cambia="${n}">↻ Cambia domanda</button><button class="btn" type="button" data-togli="${n}">✕ Togli</button></div>
  </article>`;
}
function riepilogoProf(){
  const fatte = P.lista.filter(c => !c.coll && (c.spunte.size || c.trappolaPresa));
  if(!fatte.length) return `<p class="nota">Spunta le parole chiave mentre l'alunno risponde: qui comparirà un voto indicativo.</p>`;
  const coll = P.lista.find(c => c.coll && (c.spunte.size || c.trappolaPresa));
  const bonus = coll && votoDomanda(coll) >= 7 ? .5 : 0;
  const f = fascia(Math.min(10, fatte.reduce((a, c) => a + votoDomanda(c), 0) / fatte.length + bonus));
  return `<p class="riep-prof"><span>Voto indicativo dalle spunte (${fatte.length} ${fatte.length === 1 ? "domanda" : "domande"}${bonus ? " + bonus" : ""}):</span> <b>${f.testo}</b></p>
    <p class="nota">Conta solo le parole dette: l'ordine del discorso, il lessico e gli esempi li valuti tu.</p>`;
}
function generatore(){
  const pool = poolProf();
  vai(`<header class="scheda">
      <span class="etichetta">Per il prof · ${esc(DATI.materia)} ${esc(DATI.classe)}</span>
      <h1>Generatore di domande</h1>
      <p class="mano">${esc(DATI.titolo)}: pesca le domande, spunta le parole chiave mentre l'alunno risponde.</p>
      <p class="nota">Non si salva niente e non servono nomi: ricaricando la pagina si riparte da zero.</p>
    </header>
    <section class="scheda" aria-labelledby="t-filtri">
      <h2 id="t-filtri">Su che cosa?</h2>
      <div class="chiavi" role="group" aria-label="Argomenti">${DATI.argomenti.map((a, i) => `<button class="chip${P.argomenti.has(i) ? " si" : ""}" type="button" data-arg="${i}" aria-pressed="${P.argomenti.has(i)}"><span class="sp"></span>${esc(a.titolo)}</button>`).join("")}</div>
      <div class="azioni sx"><button class="link" type="button" data-tutti="1">Tutti gli argomenti</button><button class="link" type="button" data-tutti="0">Nessuno</button></div>
      <h3>Che tipo di domande?</h3>
      <div class="chiavi" role="group" aria-label="Tipi di domanda">${TIPI_PROF.map(t => `<button class="chip${P.tipi.has(t.id) ? " si" : ""}" type="button" data-tipo="${t.id}" aria-pressed="${P.tipi.has(t.id)}"><span class="sp"></span>${t.t}</button>`).join("")}</div>
      <p class="nota">${pool.length} domande disponibili con questi filtri.${P.giro ? " Le avevi già pescate tutte: ricominciano a uscire." : ""}</p>
      <div class="azioni"><button class="btn primo grande" type="button" id="pesca"${pool.length ? "" : " disabled"}>🎲 Pesca una domanda</button>
        <button class="btn grande" type="button" id="completa"${pool.length ? "" : " disabled"}>📋 Interrogazione completa</button></div>
    </section>
    ${P.lista.length ? `<div class="lista-prof">${P.lista.map(cartaProf).join("")}</div>
    <section class="scheda" aria-labelledby="t-riep"><h2 id="t-riep">Riepilogo</h2><div id="riep">${riepilogoProf()}</div>
      <div class="azioni"><button class="btn" type="button" id="svuota">Nuovo alunno: svuota tutto</button></div></section>` : ""}
    <p class="nota centro"><a href="#">← Torna all'allenamento per gli alunni</a></p>`, "h1");
  const ridisegna = (fuoco) => { const y = scrollY; generatore(); scrollTo(0, y); if(fuoco) app.querySelector(fuoco)?.focus({preventScroll:true}); };
  app.querySelectorAll("[data-arg]").forEach(b => b.addEventListener("click", () => { const i = +b.dataset.arg; P.argomenti.has(i) ? P.argomenti.delete(i) : P.argomenti.add(i); ridisegna(`[data-arg="${i}"]`); }));
  app.querySelectorAll("[data-tipo]").forEach(b => b.addEventListener("click", () => { const t = b.dataset.tipo; P.tipi.has(t) ? P.tipi.delete(t) : P.tipi.add(t); ridisegna(`[data-tipo="${t}"]`); }));
  app.querySelectorAll("[data-tutti]").forEach(b => b.addEventListener("click", () => { P.argomenti = new Set(b.dataset.tutti === "1" ? DATI.argomenti.map((_, i) => i) : []); ridisegna(`[data-tutti="${b.dataset.tutti}"]`); }));
  const vaiAllaCarta = n => { generatore(); const c = app.querySelectorAll(".carta-prof")[n]; if(c){ c.scrollIntoView({block:"start"}); c.querySelector(".domanda p").setAttribute("tabindex", "-1"); c.querySelector(".domanda p").focus({preventScroll:true}); } };
  app.querySelector("#pesca")?.addEventListener("click", () => { const c = pescaProf(); if(c){ P.lista.push(c); vaiAllaCarta(P.lista.length - 1); } });
  app.querySelector("#completa")?.addEventListener("click", () => { interrogazioneProf(); vaiAllaCarta(0); });
  app.querySelector("#svuota")?.addEventListener("click", () => { P.lista = []; generatore(); });
  app.querySelectorAll(".carta-prof .chip").forEach(b => b.addEventListener("click", () => {
    const n = +b.dataset.c, i = +b.dataset.k, c = P.lista[n];
    if(i < 0){ c.trappolaPresa = !c.trappolaPresa; b.classList.toggle("trappola-presa", c.trappolaPresa); b.setAttribute("aria-pressed", c.trappolaPresa); }
    else { c.spunte.has(i) ? c.spunte.delete(i) : c.spunte.add(i); b.classList.toggle("si", c.spunte.has(i)); b.setAttribute("aria-pressed", c.spunte.has(i)); }
    const v = c.spunte.size || c.trappolaPresa ? votoDomanda(c) : null;
    b.closest(".carta-prof").querySelector(".voto-prof").textContent = v === null ? "" : c.coll ? (v >= 7 ? "bonus +½" : "niente bonus") : "≈ " + mezzi(v);
    app.querySelector("#riep").innerHTML = riepilogoProf();
  }));
  app.querySelectorAll("[data-det]").forEach(d => d.addEventListener("toggle", () => { P.lista[+d.dataset.det].aperta = d.open; }));
  app.querySelectorAll("[data-cambia]").forEach(b => b.addEventListener("click", () => {
    const n = +b.dataset.cambia, vecchia = P.lista[n];
    const nuova = pescaProf(x => x.k !== vecchia.k && (vecchia.coll ? x.coll : x.tipo === vecchia.tipo && x.argomento === vecchia.argomento))
      || pescaProf(x => x.k !== vecchia.k && (vecchia.coll ? x.coll : !x.coll));
    if(nuova){ P.lista[n] = nuova; ridisegna(`[data-cambia="${n}"]`); }
  }));
  app.querySelectorAll("[data-togli]").forEach(b => b.addEventListener("click", () => { P.lista.splice(+b.dataset.togli, 1); ridisegna(P.lista.length ? null : "#pesca"); }));
}
const instrada = () => location.hash === "#prof" ? generatore() : inizio();
window.addEventListener("hashchange", () => { if(location.hash === "#prof" || location.hash === "" ) instrada(); });
instrada();
/* per le prove automatiche */
window.__interrogazione = {S:() => S, P, imp, votoDomanda, fascia};
})();
