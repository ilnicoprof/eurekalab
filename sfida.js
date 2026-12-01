/* ===== La sfida a sorpresa: gioco di ripasso a squadre da proiettare sulla LIM =====
   Motore comune a tutti i capitoli. La pagina del capitolo definisce prima di questo file:
     const SFIDA = {
       id:"insiemi",                      // nome breve: serve per salvare la partita nel browser
       titolo:"Insiemi, tabelle e grafici",
       classe:"1ª", materia:"Aritmetica",
       domande:[ {d:"testo", r:"risposta", fig:"<svg…>" (facoltativa), scelte:["…","…"] (facoltative)}, … ]
     };
   Regole (dalle specifiche di progetto):
   - le squadre (2–6) scelgono a turno un bigliettino numerato; sotto c'è una domanda oppure un colpo di scena;
   - il prof giudica la risposta (Giusta / Sbagliata); se è sbagliata può rimbalzare alla squadra dopo per metà punti;
   - i colpi di scena sono circa 1 bigliettino su 4; i punti delle domande restano almeno il doppio di quelli che si muovono per caso;
   - furti e attacchi colpiscono sempre la squadra in testa, i regali vanno all'ultima: nessuno sceglie «contro chi»;
   - quello che c'è sotto un bigliettino si decide quando lo si apre (un mazzo mescolato): così i colpi grandi
     restano nella prima metà della partita e non escono mai due colpi di scena uno dopo l'altro;
   - si può sempre annullare l'ultima mossa e correggere i punti a mano; la partita resta salvata nel browser.
   Niente viene inviato a nessuno: nomi delle squadre e punteggi restano su questo dispositivo. */
(() => {
"use strict";
const DATI = window.SFIDA || (typeof SFIDA !== "undefined" ? SFIDA : null);
if(!DATI){ document.body.textContent = "Mancano le domande della sfida."; return; }

const U = 10;                       /* una risposta giusta vale 10 punti */
const K_PARTITA = "eurekalab:sfida:" + DATI.id, K_IMPOST = "eurekalab:sfida:impostazioni", K_SUONI = "eurekalab:sfida:suoni";
const COLORI = [
  {nome:"Rossi", c:"#E5534B"}, {nome:"Blu", c:"#2F6FDE"}, {nome:"Verdi", c:"#22975A"},
  {nome:"Gialli", c:"#D99A00"}, {nome:"Viola", c:"#7A4FC9"}, {nome:"Arancio", c:"#E8702A"}
];
const TINTE = ["giallo", "azzurro", "verde", "rosa", "viola", "giallo"];   /* colore dei bigliettini, riga per riga */

/* ===== i colpi di scena: bersaglio + operazione + valore ===== */
const POTERI = {
  fortuna:  {nome:"Colpo di fortuna", testo:"La vostra squadra vince da 5 a 20 punti!", op:"add", val:[5, 20], peso:4, tono:"buono"},
  tesoretto:{nome:"Tesoretto", testo:"La vostra squadra vince 30 punti!", op:"add", val:30, peso:1, tono:"buono", grande:true},
  raddoppio:{nome:"Raddoppio", testo:"La vostra prossima risposta giusta vale doppio.", op:"doppio", peso:2, tono:"buono"},
  scudo:    {nome:"Scudo", testo:"Vi protegge dal prossimo furto, fulmine o scambio.", op:"scudo", peso:2, tono:"buono"},
  inciampo: {nome:"Inciampo", testo:"La vostra squadra perde da 5 a 20 punti.", op:"add", val:[-20, -5], peso:2, tono:"cattivo"},
  frana:    {nome:"Frana", testo:"La vostra squadra perde 30 punti!", op:"add", val:-30, peso:1, tono:"cattivo", grande:true, distrugge:true},
  vuoto:    {nome:"Turno a vuoto", testo:"Niente punti questa volta: tocca alla squadra dopo.", op:"nulla", peso:1, tono:"cattivo"},
  calamita: {nome:"Calamita", testo:"Prendete da 5 a 20 punti alla squadra in testa.", op:"ruba", ber:"testa", val:[5, 20], peso:2, tono:"misto"},
  regalo:   {nome:"Regalo", testo:"Regalate da 5 a 20 punti alla squadra ultima.", op:"regala", ber:"ultima", val:[5, 20], peso:1, tono:"misto"},
  fulmine:  {nome:"Fulmine", testo:"La squadra in testa perde da 5 a 20 punti.", op:"colpisci", ber:"testa", val:[5, 20], peso:1, tono:"misto"},
  spinta:   {nome:"Spinta", testo:"La squadra ultima vince da 5 a 20 punti.", op:"aiuta", ber:"ultima", val:[5, 20], peso:1, tono:"misto"},
  scambio:  {nome:"Scambio", testo:"Scambiate i punti con la squadra in testa!", op:"scambia", ber:"testa", peso:1, tono:"misto", grande:true, distrugge:true}
};
/* disegni dei colpi di scena (tratto a pennarello, come il resto del sito) */
const T = 'fill="none" stroke="#1E2A44" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
const ICONE = {
  fortuna:`<path d="M48 14l9 19 21 3-15 15 4 21-19-10-19 10 4-21-15-15 21-3z" fill="#FFD966" ${T.slice(12)}/>`,
  tesoretto:`<path d="M16 44h64v32H16z" fill="#C9935A" ${T.slice(12)}/><path d="M16 44c0-14 10-22 32-22s32 8 32 22" fill="#E0B07A" ${T.slice(12)}/><rect x="42" y="50" width="12" height="12" rx="2" fill="#FFD966" ${T.slice(12)}/><circle cx="30" cy="30" r="5" fill="#FFD966" ${T.slice(12)}/><circle cx="66" cy="28" r="4" fill="#FFD966" ${T.slice(12)}/>`,
  raddoppio:`<rect x="14" y="22" width="40" height="52" rx="8" fill="#9FD0FF" ${T.slice(12)}/><rect x="42" y="16" width="40" height="52" rx="8" fill="#C9B8FF" ${T.slice(12)}/><text x="62" y="51" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="24" fill="#1E2A44">×2</text>`,
  scudo:`<path d="M48 12l30 10v22c0 20-14 32-30 40C32 76 18 64 18 44V22z" fill="#8EDDB4" ${T.slice(12)}/><path d="M36 46l9 9 16-18" ${T}/>`,
  inciampo:`<path d="M14 72h68" ${T}/><path d="M40 72c0-8 6-12 14-12s12 4 12 12" fill="#AEB9CA" ${T.slice(12)}/><path d="M26 30l10 8M30 22l4 12M18 34l13 4" ${T}/><circle cx="58" cy="30" r="8" fill="#FFB8C6" ${T.slice(12)}/>`,
  frana:`<path d="M10 78l20-34 14 14 12-24 30 44z" fill="#C9935A" ${T.slice(12)}/><circle cx="30" cy="24" r="6" fill="#AEB9CA" ${T.slice(12)}/><circle cx="50" cy="16" r="5" fill="#AEB9CA" ${T.slice(12)}/><circle cx="68" cy="26" r="7" fill="#AEB9CA" ${T.slice(12)}/>`,
  vuoto:`<circle cx="48" cy="48" r="32" fill="#E9EEF6" ${T.slice(12)}/><path d="M48 30v20l12 8" ${T}/>`,
  calamita:`<path d="M24 20v28a24 24 0 0048 0V20H58v28a10 10 0 01-20 0V20z" fill="#E5534B" ${T.slice(12)}/><path d="M24 20h14v12H24zM58 20h14v12H58z" fill="#E9EEF6" ${T.slice(12)}/><path d="M82 60l8 4M80 72l8 2M74 82l6 6" ${T}/>`,
  regalo:`<rect x="18" y="38" width="60" height="40" rx="4" fill="#FFB8C6" ${T.slice(12)}/><rect x="14" y="28" width="68" height="14" rx="3" fill="#FF8FA8" ${T.slice(12)}/><path d="M48 28v50M48 28c-6-12-22-14-20-4 2 6 14 4 20 4 6 0 18 2 20-4 2-10-14-8-20 4" ${T}/>`,
  fulmine:`<path d="M54 8L22 52h22l-8 36 36-48H50z" fill="#FFD966" ${T.slice(12)}/>`,
  spinta:`<path d="M48 82V30M30 46l18-18 18 18" ${T}/><path d="M22 82h52" ${T}/><circle cx="48" cy="18" r="4" fill="#1E2A44"/>`,
  scambio:`<path d="M20 34h52l-12-12M76 62H24l12 12" ${T}/>`,
  domanda:`<circle cx="48" cy="48" r="34" fill="#FFFFFF" ${T.slice(12)}/><path d="M38 38a10 10 0 1120 2c0 8-10 8-10 16" ${T}/><circle cx="48" cy="66" r="3.5" fill="#1E2A44"/>`
};
const icona = (id, cl = "") => `<svg class="${cl}" viewBox="0 0 96 96" aria-hidden="true">${ICONE[id]}</svg>`;

/* ===== aspetto ===== */
const CSS = `
:root{
  --paper:#FBFCFF; --grid:#D9E4F2;
  --ink:#1E2A44; --ink-soft:#56627A; --card:#FFFFFF; --line:#C9D5E6; --pill:#F1F5FB;
  --accent:#2F6FDE; --accent-ink:#FFFFFF; --marker:#FFE066;
  --giallo:#FFD966; --giallo-ink:#5A4300; --verde:#8EDDB4; --verde-ink:#0B4A2C;
  --azzurro:#9FD0FF; --azzurro-ink:#0D3B6E; --viola:#C9B8FF; --viola-ink:#35207A; --rosa:#FFB8C6; --rosa-ink:#6B1530;
  --errore:#C2410C; --errore-bg:#FDE7DC; --ok:#0B6B3F; --ok-bg:#D7F5E5;
  --f-display:"Baloo 2","Trebuchet MS",system-ui,sans-serif;
  --f-body:"Nunito",system-ui,-apple-system,"Segoe UI",sans-serif;
  --f-hand:"Patrick Hand","Comic Sans MS","Chalkboard SE",cursive;
}
@media (prefers-color-scheme: dark){ :root:not([data-theme="light"]){
  --paper:#141B2B; --grid:#212C42; --ink:#EEF2FA; --ink-soft:#A6B1C7; --card:#1B2438; --line:#2E3A55; --pill:#232E46;
  --accent:#7FB0FF; --accent-ink:#0B1A33; --marker:#6B5A12;
  --giallo:#E8C24F; --verde:#6FCB9C; --azzurro:#86BEF5; --viola:#B3A0F5; --rosa:#F29AAE;
  --errore:#FF9466; --errore-bg:#4A2416; --ok:#7FE0AE; --ok-bg:#163A2A; color-scheme:dark}}
:root[data-theme="dark"]{
  --paper:#141B2B; --grid:#212C42; --ink:#EEF2FA; --ink-soft:#A6B1C7; --card:#1B2438; --line:#2E3A55; --pill:#232E46;
  --accent:#7FB0FF; --accent-ink:#0B1A33; --marker:#6B5A12;
  --giallo:#E8C24F; --verde:#6FCB9C; --azzurro:#86BEF5; --viola:#B3A0F5; --rosa:#F29AAE;
  --errore:#FF9466; --errore-bg:#4A2416; --ok:#7FE0AE; --ok-bg:#163A2A; color-scheme:dark}
*{box-sizing:border-box}
[hidden]{display:none!important}
html,body{margin:0}
body{color:var(--ink);font-family:var(--f-body);font-size:16px;line-height:1.45;background-color:var(--paper);
  background-image:linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px);background-size:22px 22px}
button,input,select{font:inherit;color:inherit}
:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.sf{min-height:100dvh;display:flex;flex-direction:column;
  padding:calc(10px + env(safe-area-inset-top,0px)) max(16px,env(safe-area-inset-right,0px)) calc(10px + env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px))}
.btn{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;text-align:center;
  font-family:var(--f-display);font-weight:700;font-size:1.05rem;line-height:1.15;padding:9px 16px;border-radius:12px;border:2px solid var(--ink);
  background:var(--card);color:var(--ink);box-shadow:3px 3px 0 var(--ink);user-select:none;-webkit-user-select:none}
.btn:hover{transform:translateY(-1px);box-shadow:4px 4px 0 var(--ink)}
.btn:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--ink)}
.btn:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
.btn[disabled]{opacity:.45;pointer-events:none}
.btn.blu{background:var(--accent);color:var(--accent-ink)}
.btn.si{background:var(--ok-bg);color:var(--ok);border-color:var(--ok);box-shadow:3px 3px 0 var(--ok)}
.btn.no{background:var(--errore-bg);color:var(--errore);border-color:var(--errore);box-shadow:3px 3px 0 var(--errore)}
.btn.piccolo{font-size:.92rem;padding:5px 11px;box-shadow:2px 2px 0 var(--ink);border-radius:10px}
.btn.grande{font-size:clamp(1.1rem,2.2vw,1.6rem);padding:12px 22px}
.btn kbd{font-family:var(--f-body);font-size:.72em;font-weight:800;padding:1px 6px;border-radius:6px;border:1.5px solid currentColor;opacity:.75}

/* --- impostazioni --- */
.imp{width:min(880px,100%);margin:0 auto;display:grid;gap:18px;padding-block:6px 30px}
.imp>*{min-width:0}
.torna{justify-self:start;display:inline-flex;align-items:center;gap:6px;font-weight:800;color:var(--ink);text-decoration:none;padding:6px 12px;border:2px solid var(--ink);border-radius:999px;background:var(--card)}
.eyebrow{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-weight:800;font-size:.9rem}
.tag{font-size:.8rem;font-weight:800;padding:3px 10px;border-radius:999px;background:var(--giallo);color:var(--giallo-ink)}
.imp h1{font-family:var(--f-display);font-weight:800;font-size:clamp(2.1rem,6vw,3.4rem);line-height:1;margin:0;text-wrap:balance}
.imp h1 .hl{background:linear-gradient(transparent 58%,var(--marker) 58%,var(--marker) 92%,transparent 92%);padding:0 .12em}
.lead{margin:0;font-family:var(--f-hand);font-size:1.35rem;line-height:1.35;max-width:62ch}
.riquadro{background:var(--card);border:2px solid var(--ink);border-radius:18px;box-shadow:5px 5px 0 var(--ink);padding:18px;display:grid;gap:14px;min-width:0}
.riquadro h2{margin:0;font-family:var(--f-display);font-size:1.4rem;line-height:1.1}
.campo{display:grid;gap:6px}
.campo>span{font-weight:800}
.scelte-imp{display:flex;flex-wrap:wrap;gap:8px}
.scelta-imp{position:relative}
.scelta-imp input{position:absolute;opacity:0;pointer-events:none}
.scelta-imp span{display:inline-block;padding:7px 14px;border-radius:999px;border:2px solid var(--ink);background:var(--card);font-weight:800;cursor:pointer}
.scelta-imp input:checked+span{background:var(--ink);color:var(--paper)}
.scelta-imp input:focus-visible+span{outline:3px solid var(--accent);outline-offset:2px}
.squadre-imp{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}
.sq-imp{display:flex;align-items:center;gap:8px;padding:6px 8px;border:2px solid var(--line);border-radius:12px;background:var(--pill)}
.sq-imp i{width:22px;height:22px;border-radius:50%;flex:none;border:2px solid var(--ink)}
.sq-imp input{min-width:0;flex:1;border:0;background:transparent;font-weight:800;font-size:1.05rem;padding:4px 2px}
.regole{margin:0;padding-left:1.2em;display:grid;gap:6px}
.poteri-elenco{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}
.pot-mini{display:flex;align-items:center;gap:10px;padding:6px 8px;border-radius:12px;background:var(--pill)}
.pot-mini svg{width:40px;height:40px;flex:none;background:#FFFFFF;border-radius:10px;border:1.5px solid var(--line)}
.pot-mini b{display:block;font-family:var(--f-display);line-height:1.1}
.pot-mini small{display:block;color:var(--ink-soft);line-height:1.2}
.azioni{display:flex;gap:12px;flex-wrap:wrap;align-items:center}
.nota{margin:0;color:var(--ink-soft);font-size:.92rem}
.firma{display:inline-flex;align-items:center;gap:8px;padding:5px 14px 5px 5px;border-radius:999px;background:var(--card);border:1px solid var(--line);font-size:.85rem;color:var(--ink-soft);justify-self:end}
.firma img{width:30px;height:30px;border-radius:50%;background:#FFFFFF;border:1px solid var(--line)}
.firma b{color:var(--ink)}

/* --- tabellone --- */
.gioco{flex:1;display:flex;flex-direction:column;gap:clamp(8px,1.4vh,14px);min-height:0}
.testa{display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:space-between}
.testa h1{margin:0;font-family:var(--f-display);font-size:clamp(1.15rem,2.2vw,1.7rem);line-height:1.05}
.testa h1 small{display:block;font-family:var(--f-body);font-size:.6em;font-weight:800;color:var(--ink-soft)}
.strumenti{display:flex;gap:8px;flex-wrap:wrap}
.squadre{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:clamp(6px,1vw,12px)}
.sq{position:relative;display:grid;grid-template-columns:1fr auto;align-items:center;gap:2px 8px;padding:clamp(6px,1vh,10px) clamp(8px,1vw,14px);
  border:2.5px solid var(--sq);border-radius:14px;background:var(--card);min-width:0;transition:transform .2s ease,box-shadow .2s ease}
.sq.turno{transform:translateY(-3px);box-shadow:0 6px 0 var(--sq);background:color-mix(in srgb,var(--sq) 14%,var(--card))}
.sq .nome{font-family:var(--f-display);font-weight:800;font-size:clamp(1rem,1.9vw,1.5rem);line-height:1.05;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ink)}
.sq .nome::before{content:"";display:inline-block;width:.62em;height:.62em;border-radius:50%;background:var(--sq);margin-right:.35em;vertical-align:.05em;border:2px solid var(--ink)}
.sq .pt{font-family:var(--f-display);font-weight:800;font-size:clamp(1.5rem,3.4vw,2.8rem);line-height:1;font-variant-numeric:tabular-nums;grid-row:span 2}
.sq .stati{font-size:.85rem;font-weight:800;color:var(--ink-soft);min-height:1.2em;display:flex;gap:6px;align-items:center}
.sq .stati svg{width:22px;height:22px}
.sq .turno-tag{position:absolute;top:-12px;left:10px;font-size:.72rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;padding:1px 8px;border-radius:999px;background:var(--sq);color:#FFFFFF}
.sq .corr{display:none;gap:4px}
.correggi .sq .corr{display:flex}
.sq .corr button{all:unset;cursor:pointer;width:30px;height:28px;display:grid;place-items:center;border:2px solid var(--ink);border-radius:8px;background:var(--card);font-weight:800}
.sq .vola{position:absolute;right:12px;top:-6px;font-family:var(--f-display);font-weight:800;font-size:clamp(1.2rem,2.4vw,2rem);pointer-events:none;animation:vola 1.4s ease-out forwards}
@keyframes vola{0%{opacity:0;transform:translateY(10px)}15%{opacity:1}100%{opacity:0;transform:translateY(-34px)}}
.tabellone{flex:1;min-height:0;display:grid;grid-template-columns:repeat(var(--c),minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:clamp(8px,1.3vw,16px);padding:4px 6px 8px 0}
.big{all:unset;box-sizing:border-box;cursor:pointer;position:relative;display:grid;place-items:center;border-radius:16px 16px 22px 6px;border:2.5px solid var(--ink);
  box-shadow:4px 5px 0 var(--ink);font-family:var(--f-display);font-weight:800;font-size:clamp(1.8rem,5.4vmin,4.4rem);line-height:1;min-height:70px;
  background:var(--t);color:#1E2A44;transition:transform .12s ease}
.big::after{content:"";position:absolute;right:-2px;bottom:-2px;width:22%;max-width:34px;aspect-ratio:1;background:linear-gradient(135deg,transparent 50%,rgba(30,42,68,.22) 50%);border-radius:0 0 20px 0}
.big:hover{transform:translateY(-2px) rotate(-1deg)}
.big:focus-visible{outline:4px solid var(--accent);outline-offset:3px}
.big.aperto{cursor:default;background:transparent;border-style:dashed;border-color:var(--line);box-shadow:none;color:var(--ink-soft);transform:none}
.big.aperto::after{display:none}
.big.aperto svg{width:clamp(30px,7vmin,64px);height:auto;opacity:.55}
.big.aperto .chi{position:absolute;left:8px;top:6px;width:14px;height:14px;border-radius:50%;background:var(--sq);border:2px solid var(--ink)}
.big.aperto .num{position:absolute;right:10px;top:4px;font-size:.36em;color:var(--ink-soft)}
.t-giallo{--t:#FFD966}.t-azzurro{--t:#9FD0FF}.t-verde{--t:#8EDDB4}.t-rosa{--t:#FFB8C6}.t-viola{--t:#C9B8FF}
.pie{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;font-size:.9rem;color:var(--ink-soft);font-weight:700}

/* --- la carta che si apre --- */
.velo{position:fixed;inset:0;z-index:40;background:rgba(20,27,43,.58);display:grid;place-items:center;
  padding:calc(12px + env(safe-area-inset-top,0px)) max(12px,env(safe-area-inset-right,0px)) calc(12px + env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px))}
.carta{width:min(1100px,100%);max-height:100%;overflow:auto;background:var(--card);border:3px solid var(--ink);border-radius:22px;box-shadow:8px 8px 0 var(--ink);
  padding:clamp(14px,2.4vw,30px);display:grid;gap:clamp(10px,1.8vh,18px);animation:gira .35s ease-out}
@keyframes gira{from{transform:perspective(900px) rotateY(80deg) scale(.9);opacity:0}to{transform:none;opacity:1}}
@media (prefers-reduced-motion: reduce){.carta,.sq,.big,.sq .vola{animation:none!important;transition:none!important}}
.carta-testa{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.chip{display:inline-flex;align-items:center;gap:8px;font-weight:800;font-size:clamp(.95rem,1.6vw,1.2rem);padding:4px 12px;border-radius:999px;border:2px solid var(--sq,var(--ink));background:color-mix(in srgb,var(--sq,var(--ink)) 14%,var(--card))}
.chip i{width:14px;height:14px;border-radius:50%;background:var(--sq);border:2px solid var(--ink)}
.timer{font-family:var(--f-display);font-weight:800;font-size:clamp(1.2rem,2.4vw,1.9rem);font-variant-numeric:tabular-nums;padding:2px 14px;border-radius:12px;border:2px solid var(--ink);background:var(--pill)}
.timer.fine{background:var(--errore-bg);color:var(--errore);border-color:var(--errore)}
.domanda{margin:0;font-family:var(--f-display);font-weight:700;font-size:clamp(1.35rem,3.3vw,2.7rem);line-height:1.15;text-wrap:balance}
.figura{display:flex;justify-content:center}
.figura svg{width:min(100%,720px);height:auto;max-height:44vh}
.opzioni{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:10px;margin:0;padding:0;list-style:none}
.opzioni li{display:flex;gap:10px;align-items:center;padding:8px 14px;border:2px solid var(--line);border-radius:14px;background:var(--pill);font-weight:800;font-size:clamp(1.05rem,2.1vw,1.6rem)}
.opzioni li b{display:inline-grid;place-items:center;width:1.7em;height:1.7em;border-radius:50%;background:var(--ink);color:var(--paper);flex:none;font-size:.85em}
.risposta{margin:0;padding:clamp(10px,1.6vw,16px) clamp(12px,2vw,20px);border-radius:16px;background:var(--ok-bg);color:var(--ok);border:2px dashed var(--ok);
  font-family:var(--f-display);font-weight:800;font-size:clamp(1.2rem,2.7vw,2.1rem);line-height:1.2}
.risposta small{display:block;font-family:var(--f-body);font-size:.5em;letter-spacing:.06em;text-transform:uppercase}
.esito{margin:0;font-weight:800;font-size:clamp(1.05rem,2vw,1.5rem)}
.esito.si{color:var(--ok)}.esito.no{color:var(--errore)}
.comandi{display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:center}
.potere{display:grid;justify-items:center;text-align:center;gap:clamp(6px,1.2vh,12px)}
.potere .ico{width:clamp(110px,22vmin,200px);height:auto;background:#FFFFFF;border-radius:28px;border:3px solid var(--ink);box-shadow:5px 5px 0 var(--ink);animation:salta .6s ease-out}
@keyframes salta{0%{transform:scale(.4) rotate(-12deg)}60%{transform:scale(1.12) rotate(4deg)}100%{transform:none}}
.potere h2{margin:0;font-family:var(--f-display);font-weight:800;font-size:clamp(2rem,5vw,3.8rem);line-height:1}
.potere .eff{margin:0;font-size:clamp(1.15rem,2.6vw,2rem);font-weight:700;max-width:34ch}
.rullo{font-family:var(--f-display);font-weight:800;font-size:clamp(2.6rem,8vw,5.5rem);line-height:1;font-variant-numeric:tabular-nums;min-height:1em}
.rullo .ico-rullo{width:1.1em;height:1.1em;vertical-align:middle}
.buono .rullo{color:var(--ok)}.cattivo .rullo{color:var(--errore)}
.racconto{margin:0;font-size:clamp(1.05rem,2.2vw,1.6rem);font-weight:800}
.conferma{display:grid;gap:14px;justify-items:center;text-align:center}
.conferma h2{margin:0;font-family:var(--f-display);font-size:clamp(1.5rem,3.4vw,2.4rem)}

/* --- fine partita --- */
.fine{width:min(1300px,100%);margin:0 auto;display:grid;gap:18px;padding-block:6px 30px}
.fine>*{min-width:0}
.fine h1{margin:0;font-family:var(--f-display);font-size:clamp(2rem,5vw,3.4rem);line-height:1;text-align:center}
.podio{display:flex;justify-content:center;align-items:flex-end;gap:clamp(8px,2vw,20px);min-height:260px;flex-wrap:wrap}
.gradino{display:grid;justify-items:center;gap:6px;width:clamp(110px,22vw,220px)}
.gradino .blocco{width:100%;display:grid;place-items:center;border:3px solid var(--ink);border-bottom:0;border-radius:14px 14px 0 0;background:var(--sq);color:#FFFFFF;
  font-family:var(--f-display);font-weight:800;font-size:clamp(2rem,5vw,3.4rem);box-shadow:5px 0 0 var(--ink)}
.gradino b{font-family:var(--f-display);font-size:clamp(1.1rem,2.4vw,1.7rem);line-height:1.05;text-align:center;overflow-wrap:anywhere}
.gradino span{font-weight:800;font-variant-numeric:tabular-nums;font-size:clamp(1rem,2vw,1.4rem)}
.altri{margin:0;padding:0;list-style:none;display:flex;justify-content:center;gap:10px;flex-wrap:wrap}
.altri li{padding:5px 12px;border-radius:999px;border:2px solid var(--sq);font-weight:800}
.ripasso{margin:0;padding-left:1.3em;display:grid;gap:10px;font-size:clamp(1rem,1.5vw,1.45rem)}
.ripasso li b{font-family:var(--f-display)}
.ripasso li span{display:block;color:var(--ok);font-weight:800}

@media (max-width:700px){
  .tabellone{grid-template-columns:repeat(min(var(--c),4),minmax(0,1fr));grid-auto-rows:72px;flex:none}
  .squadre{grid-template-columns:repeat(min(var(--n),3),minmax(0,1fr))}
  .sq .turno-tag{display:none}
  .sq .nome{white-space:normal;overflow-wrap:anywhere;font-size:.98rem}
  .sq .pt{font-size:1.5rem}
  .carta{border-radius:16px;box-shadow:4px 4px 0 var(--ink)}
}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
`;

/* ===== utilità ===== */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const mescola = a => { const b = [...a]; for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const leggi = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const scrivi = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const togli = k => { try { localStorage.removeItem(k); } catch {} };
const segno = n => (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n);

/* ===== suoni brevi (si possono spegnere) ===== */
let suoniOn = leggi(K_SUONI, true), audio = null;
function suona(tipo){
  if(!suoniOn) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const note = {apri:[[523, .07], [784, .09]], si:[[659, .1], [880, .16]], no:[[262, .14], [196, .22]], tick:[[1200, .025]],
      potere:[[523, .07], [659, .07], [784, .07], [1047, .14]], male:[[392, .1], [311, .1], [233, .2]], tempo:[[880, .12], [880, .12], [880, .2]],
      fine:[[523, .12], [659, .12], [784, .12], [1047, .3]]}[tipo] || [];
    let t = audio.currentTime + .01;
    for(const [f, d] of note){
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = tipo === "tick" ? "square" : "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d + .02); t += d * .9;
    }
  } catch {}
}

/* ===== stato della partita ===== */
let S = null;                 /* la partita */
let annulla = [];             /* le partite di prima, per «Annulla» */
let carta = null;             /* la carta aperta in questo momento (non si salva: si chiude all'annullamento) */
let timerId = null, correggi = false;
const salva = () => { if(S) scrivi(K_PARTITA, S); };
const fotografa = () => { annulla.push(JSON.stringify(S)); if(annulla.length > 40) annulla.shift(); };

function impostazioniIniziali(){
  const d = leggi(K_IMPOST, null);
  return {
    n: d?.n || 3, nomi: d?.nomi || COLORI.map(c => c.nome), caselle: d?.caselle || 15,
    poteri: d?.poteri ?? "normale", sbagliata: d?.sbagliata || "rimbalzo", timer: d?.timer ?? 0
  };
}
/* il mazzo dei bigliettini: domande pescate a caso + colpi di scena secondo i pesi */
function nuovoMazzo(caselle, quota){
  const nPot = quota === "no" ? 0 : Math.round(caselle * (quota === "pochi" ? .17 : .25));
  const nDom = Math.min(caselle - nPot, DATI.domande.length);
  const domande = mescola(DATI.domande.map((_, i) => i)).slice(0, nDom).map(i => ({t:"d", i}));
  const pesi = Object.entries(POTERI).flatMap(([id, p]) => Array(p.peso).fill(id));
  const poteri = []; let grandi = 0;
  while(poteri.length < caselle - domande.length){
    const id = pesi[rnd(0, pesi.length - 1)];
    if(POTERI[id].grande && grandi >= 1) continue;
    if(POTERI[id].grande) grandi++;
    poteri.push({t:"p", id});
  }
  return mescola([...domande, ...poteri]);
}
function nuovaPartita(imp){
  const squadre = Array.from({length:imp.n}, (_, i) => ({nome:(imp.nomi[i] || COLORI[i].nome).trim().slice(0, 24) || COLORI[i].nome, c:COLORI[i].c}));
  S = {v:1, imp, squadre, punti:squadre.map(() => 0), scudo:squadre.map(() => false), doppio:squadre.map(() => false),
    turno:0, mazzo:nuovoMazzo(imp.caselle, imp.poteri), celle:Array(imp.caselle).fill(null), aperte:0, ultimoPotere:false,
    sbagliate:[], finita:false, iniziata:Date.now()};
  annulla = []; salva();
}

/* pesca il contenuto del bigliettino al momento dell'apertura, rispettando i vincoli */
function pesca(){
  const m = S.mazzo, meta = S.aperte >= S.imp.caselle / 2;
  const ok = c => !(c.t === "p" && ((S.ultimoPotere) || (meta && POTERI[c.id].distrugge)));
  let k = m.findIndex(ok);
  if(k < 0) k = m.findIndex(c => !(c.t === "p" && meta && POTERI[c.id].distrugge));
  if(k < 0) k = 0;
  let c = m.splice(k, 1)[0];
  if(c.t === "p" && meta && POTERI[c.id].distrugge) c = {t:"p", id:POTERI[c.id].op === "scambia" ? "calamita" : "inciampo"};
  return c;
}

/* squadra in testa / ultima tra le altre (a parità, la prima che viene dopo nel giro) */
function bersaglio(chi, tipo){
  const n = S.squadre.length, giro = Array.from({length:n - 1}, (_, k) => (chi + 1 + k) % n);
  return giro.reduce((best, i) => (tipo === "testa" ? S.punti[i] > S.punti[best] : S.punti[i] < S.punti[best]) ? i : best, giro[0]);
}
const valore = v => Array.isArray(v) ? 5 * rnd(Math.ceil(Math.min(...v) / 5), Math.floor(Math.max(...v) / 5)) : v;
function cambia(i, delta){ const prima = S.punti[i]; S.punti[i] = Math.max(0, S.punti[i] + delta); return S.punti[i] - prima; }

/* ===== disegno ===== */
const radice = () => $("#sfida");
function mostraImpostazioni(){
  fermaTimer(); carta = null;
  const imp = impostazioniIniziali(), salvata = leggi(K_PARTITA, null);
  const ripresa = salvata && !salvata.finita && salvata.v === 1 && salvata.aperte > 0;
  const radio = (nome, val, testo, att) => `<label class="scelta-imp"><input type="radio" name="${nome}" value="${val}"${String(att) === String(val) ? " checked" : ""}><span>${testo}</span></label>`;
  radice().innerHTML = `<div class="imp">
    <a class="torna" href="index.html">← Eureka! Lab</a>
    <div class="eyebrow"><span class="tag">${esc(DATI.materia)}</span>${esc(DATI.classe)} media · ${esc(DATI.titolo)} · sfida a squadre per la LIM</div>
    <h1>la sfida <span class="hl">a sorpresa</span></h1>
    <p class="lead">Ogni squadra a turno sceglie un bigliettino. Sotto c'è una domanda… oppure un colpo di scena che fa vincere, perdere o rubare punti! Vince la squadra con più punti quando i bigliettini sono finiti.</p>
    ${ripresa ? `<div class="riquadro" style="border-color:var(--accent);box-shadow:5px 5px 0 var(--accent)"><h2>C'è una partita in corso</h2>
      <p class="nota" style="font-size:1rem">${salvata.squadre.map((s, i) => `${esc(s.nome)} ${salvata.punti[i]}`).join(" · ")} — bigliettini aperti: ${salvata.aperte} su ${salvata.imp.caselle}</p>
      <div class="azioni"><button class="btn blu grande" type="button" id="riprendi">Riprendi la partita</button></div></div>` : ""}
    <form class="riquadro" id="form-imp">
      <h2>Prepara la partita</h2>
      <div class="campo"><span>Quante squadre?</span><div class="scelte-imp">${[2, 3, 4, 5, 6].map(n => radio("n", n, n, imp.n)).join("")}</div></div>
      <div class="campo"><span>Nomi delle squadre <small style="font-weight:600;color:var(--ink-soft)">(restano solo su questo dispositivo)</small></span><div class="squadre-imp" id="nomi"></div></div>
      <div class="campo"><span>Quanti bigliettini?</span><div class="scelte-imp">${[[12, "12 · 10 min"], [15, "15 · 15 min"], [20, "20 · 20 min"], [24, "24 · 25 min"]].map(([v, t]) => radio("caselle", v, t, imp.caselle)).join("")}</div></div>
      <div class="campo"><span>Colpi di scena</span><div class="scelte-imp">${radio("poteri", "normale", "Sì, 1 su 4", imp.poteri)}${radio("poteri", "pochi", "Pochi, 1 su 6", imp.poteri)}${radio("poteri", "no", "No, solo domande", imp.poteri)}</div></div>
      <div class="campo"><span>Se la risposta è sbagliata</span><div class="scelte-imp">${radio("sbagliata", "rimbalzo", "Rimbalza alla squadra dopo (metà punti)", imp.sbagliata)}${radio("sbagliata", "zero", "Nessun punto", imp.sbagliata)}</div></div>
      <div class="campo"><span>Tempo per rispondere</span><div class="scelte-imp">${radio("timer", 0, "Senza tempo", imp.timer)}${radio("timer", 30, "30 secondi", imp.timer)}${radio("timer", 60, "60 secondi", imp.timer)}</div></div>
      <div class="azioni"><button class="btn blu grande" type="submit">${ripresa ? "Nuova partita" : "Inizia la sfida"} ▶</button>
        <span class="nota">Sulla LIM conviene lo schermo intero (tasto F).</span></div>
    </form>
    <div class="riquadro"><h2>Come si gioca</h2>
      <ol class="regole">
        <li>La squadra di turno sceglie un numero; il prof tocca il bigliettino (o scrive il numero sulla tastiera).</li>
        <li><b>Domanda:</b> la squadra si consulta (20–30 secondi), poi risponde il portavoce, che cambia ogni volta. Il prof preme <b>Giusta</b> (+${U} punti) o <b>Sbagliata</b>${imp.sbagliata === "rimbalzo" ? "; se è sbagliata può rispondere la squadra dopo, per metà punti" : ""}.</li>
        <li><b>Colpo di scena:</b> succede subito. Furti, fulmini e scambi colpiscono sempre la squadra in testa; regali e spinte vanno a quella ultima.</li>
        <li>Dopo ogni errore si spiega la risposta giusta: alla fine c'è l'elenco delle domande da ripassare.</li>
      </ol>
      <p class="nota">Tasti per il prof: <b>spazio</b> mostra la risposta · <b>G</b> giusta · <b>S</b> sbagliata · <b>Invio</b> avanti · <b>Z</b> annulla · <b>F</b> schermo intero · un numero + Invio apre quel bigliettino.</p>
    </div>
    <div class="riquadro"><h2>I colpi di scena</h2>
      <div class="poteri-elenco">${Object.entries(POTERI).map(([id, p]) => `<div class="pot-mini">${icona(id)}<div><b>${p.nome}</b><small>${p.testo}</small></div></div>`).join("")}</div>
    </div>
    <span class="firma"><img src="immagini/logo-mini.png" alt=""><span>Powered by <b>ilnicoprof</b></span></span>
  </div>`;
  const form = $("#form-imp");
  const nomi = [...imp.nomi];
  const disegnaNomi = () => {
    const n = +form.n.value;
    $("#nomi").innerHTML = Array.from({length:n}, (_, i) => `<label class="sq-imp"><i style="background:${COLORI[i].c}"></i><input name="nome${i}" maxlength="24" value="${esc(nomi[i] || COLORI[i].nome)}" aria-label="Nome della squadra ${i + 1}"></label>`).join("");
  };
  form.addEventListener("input", e => { if(e.target.name?.startsWith("nome")) nomi[+e.target.name.slice(4)] = e.target.value; });
  form.addEventListener("change", e => { if(e.target.name === "n") disegnaNomi(); });
  disegnaNomi();
  form.addEventListener("submit", e => {
    e.preventDefault();
    const n = +form.n.value;
    const nuova = {n, nomi:COLORI.map((c, i) => (nomi[i] || "").trim() || c.nome), caselle:+form.caselle.value, poteri:form.poteri.value, sbagliata:form.sbagliata.value, timer:+form.timer.value};
    scrivi(K_IMPOST, nuova); suona("apri");
    nuovaPartita(nuova); mostraGioco();
  });
  $("#riprendi")?.addEventListener("click", () => { S = salvata; annulla = []; mostraGioco(); });
  window.scrollTo(0, 0);
}

function colonne(n){ return n === 12 ? 4 : n === 24 ? 6 : 5; }
function mostraGioco(){
  const c = colonne(S.imp.caselle);
  radice().innerHTML = `<div class="gioco">
    <div class="testa">
      <h1>${esc(DATI.titolo)}<small>La sfida a sorpresa · ${esc(DATI.classe)} media</small></h1>
      <div class="strumenti">
        <button class="btn piccolo" type="button" id="b-annulla" title="Annulla l'ultima mossa (Z)">↶ Annulla</button>
        <button class="btn piccolo" type="button" id="b-correggi" aria-pressed="false" title="Correggi i punti a mano">± Punti</button>
        <button class="btn piccolo" type="button" id="b-suoni" aria-pressed="${suoniOn}">${suoniOn ? "🔊" : "🔇"}<span class="sr">Suoni</span></button>
        <button class="btn piccolo" type="button" id="b-schermo" title="Schermo intero (F)">⛶<span class="sr">Schermo intero</span></button>
        <button class="btn piccolo" type="button" id="b-esci">Fine</button>
      </div>
    </div>
    <div class="squadre" id="squadre" style="--n:${S.squadre.length}"></div>
    <div class="tabellone" id="tabellone" style="--c:${c}"></div>
    <div class="pie"><span id="stato-pie"></span><span>Powered by <b>ilnicoprof</b></span></div>
    <p class="sr" aria-live="polite" id="annuncio"></p>
  </div>`;
  $("#b-annulla").addEventListener("click", annullaMossa);
  $("#b-correggi").addEventListener("click", e => { correggi = !correggi; e.currentTarget.setAttribute("aria-pressed", correggi); disegnaSquadre(); });
  $("#b-suoni").addEventListener("click", e => { suoniOn = !suoniOn; scrivi(K_SUONI, suoniOn); e.currentTarget.innerHTML = (suoniOn ? "🔊" : "🔇") + '<span class="sr">Suoni</span>'; e.currentTarget.setAttribute("aria-pressed", suoniOn); });
  $("#b-schermo").addEventListener("click", schermoIntero);
  $("#b-esci").addEventListener("click", chiediFine);
  disegnaSquadre(); disegnaTabellone();
  if(S.finita) mostraFine();
}
function disegnaSquadre(voli = {}){
  const el = $("#squadre"); if(!el) return;
  el.classList.toggle("correggi", correggi);
  el.innerHTML = S.squadre.map((s, i) => `<div class="sq${i === S.turno ? " turno" : ""}" style="--sq:${s.c}">
    ${i === S.turno ? '<span class="turno-tag">tocca a voi</span>' : ""}
    <span class="nome" title="${esc(s.nome)}">${esc(s.nome)}</span>
    <span class="pt">${S.punti[i]}</span>
    <span class="stati">${S.scudo[i] ? icona("scudo") + "scudo" : ""}${S.doppio[i] ? icona("raddoppio") + "doppio" : ""}
      <span class="corr"><button type="button" data-corr="${i}" data-d="-5" aria-label="Togli 5 punti a ${esc(s.nome)}">−</button><button type="button" data-corr="${i}" data-d="5" aria-label="Aggiungi 5 punti a ${esc(s.nome)}">+</button></span></span>
    ${voli[i] ? `<span class="vola" style="color:${voli[i] > 0 ? "var(--ok)" : "var(--errore)"}">${segno(voli[i])}</span>` : ""}
  </div>`).join("");
  el.querySelectorAll("[data-corr]").forEach(b => b.addEventListener("click", () => {
    const i = +b.dataset.corr; fotografa(); const d = cambia(i, +b.dataset.d); salva(); disegnaSquadre({[i]:d});
  }));
  const pie = $("#stato-pie"); if(pie) pie.textContent = `Bigliettini aperti: ${S.aperte} su ${S.imp.caselle}`;
}
function disegnaTabellone(){
  const el = $("#tabellone"); if(!el) return;
  const c = colonne(S.imp.caselle);
  el.innerHTML = S.celle.map((x, k) => {
    const tinta = TINTE[Math.floor(k / c) % TINTE.length];
    if(!x) return `<button class="big t-${tinta}" type="button" data-k="${k}" aria-label="Bigliettino ${k + 1}">${k + 1}</button>`;
    const chi = S.squadre[x.chi];
    return `<div class="big aperto" aria-label="Bigliettino ${k + 1}, già aperto"><span class="chi" style="--sq:${chi.c}"></span><span class="num">${k + 1}</span>${icona(x.t === "d" ? "domanda" : x.id)}</div>`;
  }).join("");
  el.querySelectorAll("[data-k]").forEach(b => b.addEventListener("click", () => apri(+b.dataset.k)));
}
const annuncia = t => { const a = $("#annuncio"); if(a) a.textContent = t; };

/* ===== aprire un bigliettino ===== */
function apri(k){
  if(carta || S.finita || S.celle[k]) return;
  fotografa();
  const c = pesca();
  S.celle[k] = {...c, chi:S.turno}; S.aperte++; S.ultimoPotere = c.t === "p";
  salva(); disegnaTabellone(); disegnaSquadre();
  if(c.t === "d") apriDomanda(k, c.i); else apriPotere(k, c.id);
}
function velo(html){
  let v = $(".velo");
  if(!v){ v = document.createElement("div"); v.className = "velo"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); document.body.append(v); }
  v.innerHTML = `<div class="carta">${html}</div>`;
  return v.firstElementChild;
}
function chiudiVelo(){ fermaTimer(); $(".velo")?.remove(); carta = null; }
const chipSquadra = i => `<span class="chip" style="--sq:${S.squadre[i].c}"><i></i>${esc(S.squadre[i].nome)}</span>`;

function apriDomanda(k, qi){
  const q = DATI.domande[qi], chi = S.turno;
  carta = {tipo:"d", k, qi, fase:"chi", chi, rimbalzo:null, mostrata:false};
  suona("apri");
  disegnaDomanda();
  annuncia(`Bigliettino ${k + 1}: domanda per ${S.squadre[chi].nome}. ${q.d}`);
  if(S.imp.timer) avviaTimer(S.imp.timer);
}
function disegnaDomanda(){
  const q = DATI.domande[carta.qi], risponde = carta.fase === "rimbalzo" ? carta.rimbalzo : carta.chi;
  const fatta = carta.fase === "fatto";
  const valoreOra = i => (carta.fase === "rimbalzo" ? U / 2 : U) * (S.doppio[i] ? 2 : 1);
  const el = velo(`
    <div class="carta-testa">${fatta ? `<span class="chip">Bigliettino ${carta.k + 1}</span>` : `${chipSquadra(risponde)}<span class="chip">${carta.fase === "rimbalzo" ? "Rimbalzo! " : ""}vale ${valoreOra(risponde)} punti</span>`}
      ${S.imp.timer && !fatta ? `<span class="timer" id="timer">${carta.restano ?? S.imp.timer}</span>` : ""}</div>
    <p class="domanda">${esc(q.d)}</p>
    ${q.fig ? `<div class="figura">${q.fig}</div>` : ""}
    ${q.scelte ? `<ul class="opzioni">${q.scelte.map((s, j) => `<li><b>${"ABCD"[j]}</b>${esc(s)}</li>`).join("")}</ul>` : ""}
    ${carta.mostrata ? `<p class="risposta"><small>Risposta</small>${esc(q.r)}</p>` : ""}
    ${carta.esito ? `<p class="esito ${carta.esito.si ? "si" : "no"}">${esc(carta.esito.testo)}</p>` : ""}
    <div class="comandi">${fatta
      ? `<button class="btn blu grande" type="button" data-a="avanti">Avanti <kbd>Invio</kbd></button>`
      : `${carta.mostrata ? "" : `<button class="btn grande" type="button" data-a="mostra">Mostra risposta <kbd>spazio</kbd></button>`}
         <button class="btn si grande" type="button" data-a="giusta">✓ Giusta <kbd>G</kbd></button>
         <button class="btn no grande" type="button" data-a="sbagliata">✗ Sbagliata <kbd>S</kbd></button>`}</div>`);
  el.querySelectorAll("[data-a]").forEach(b => b.addEventListener("click", () => azioneDomanda(b.dataset.a)));
  el.querySelector("[data-a]")?.focus({preventScroll:true});
}
function azioneDomanda(a){
  if(!carta || carta.tipo !== "d") return;
  if(a === "mostra"){ if(carta.fase !== "fatto"){ carta.mostrata = true; disegnaDomanda(); } return; }
  if(a === "avanti"){ if(carta.fase === "fatto") passaTurno(); return; }
  if(carta.fase === "fatto") return;
  fermaTimer();
  const i = carta.fase === "rimbalzo" ? carta.rimbalzo : carta.chi;
  if(a === "giusta"){
    const v = (carta.fase === "rimbalzo" ? U / 2 : U) * (S.doppio[i] ? 2 : 1);
    const raddoppiata = S.doppio[i]; S.doppio[i] = false;
    const d = cambia(i, v);
    carta.esito = {si:true, testo:`Giusta! ${S.squadre[i].nome} ${segno(d)} punti${raddoppiata ? " (raddoppio usato)" : ""}.`};
    carta.fase = "fatto"; carta.mostrata = true; suona("si");
    salva(); disegnaSquadre({[i]:d}); disegnaDomanda();
    annuncia(carta.esito.testo);
    return;
  }
  /* sbagliata */
  if(carta.fase === "chi"){ if(!S.sbagliate.includes(carta.qi)) S.sbagliate.push(carta.qi); }
  suona("no");
  if(carta.fase === "chi" && S.imp.sbagliata === "rimbalzo" && S.squadre.length > 1 && !carta.mostrata){
    carta.fase = "rimbalzo"; carta.rimbalzo = (carta.chi + 1) % S.squadre.length;
    carta.esito = {si:false, testo:`Sbagliata. Rimbalzo: può rispondere ${S.squadre[carta.rimbalzo].nome}!`};
    salva(); disegnaDomanda(); annuncia(carta.esito.testo);
    if(S.imp.timer) avviaTimer(S.imp.timer);
    return;
  }
  carta.esito = {si:false, testo:carta.fase === "rimbalzo" ? "Sbagliata anche questa: nessun punto. Ecco la risposta giusta." : "Sbagliata: nessun punto. Ecco la risposta giusta."};
  carta.fase = "fatto"; carta.mostrata = true;
  salva(); disegnaDomanda(); annuncia(carta.esito.testo);
}

function apriPotere(k, id){
  const p = POTERI[id], chi = S.turno;
  carta = {tipo:"p", k, id, chi, fatto:false};
  suona(p.tono === "cattivo" ? "male" : "potere");
  const el = velo(`<div class="potere ${p.tono}">
      ${chipSquadra(chi)}
      ${icona(id, "ico")}
      <h2>${p.nome}</h2>
      <p class="eff">${p.testo}</p>
      <div class="rullo" id="rullo" aria-hidden="true"></div>
      <p class="racconto" id="racconto" aria-live="polite"></p>
      <div class="comandi"><button class="btn blu grande" type="button" data-a="avanti" disabled>Avanti <kbd>Invio</kbd></button></div></div>`);
  el.querySelector("[data-a]").addEventListener("click", () => { if(carta?.fatto) passaTurno(); });
  annuncia(`Bigliettino ${k + 1}: colpo di scena per ${S.squadre[chi].nome}. ${p.nome}: ${p.testo}`);
  const v = valore(p.val ?? 0);
  const ridotto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rullo = $("#rullo");
  if(Array.isArray(p.val) && !ridotto){
    let n = 0; const giri = 14;
    const gira = () => { n++; rullo.textContent = segno(valore(p.val)); suona("tick"); if(n < giri) setTimeout(gira, 40 + n * 9); else applica(v); };
    gira();
  } else setTimeout(() => applica(v), ridotto ? 0 : 450);
}
function applica(v){
  if(!carta || carta.tipo !== "p") return;
  const p = POTERI[carta.id], chi = carta.chi, voli = {}, nome = i => S.squadre[i].nome;
  let racconto = "", mostra = "";
  let parato = false;
  const conScudo = t => { if(!S.scudo[t]) return false; S.scudo[t] = false; parato = true; racconto = `Scudo! ${nome(t)} si è protetta: non succede niente.`; return true; };
  switch(p.op){
    case "add": { const d = cambia(chi, v); voli[chi] = d; mostra = segno(v); racconto = d === v ? `${nome(chi)} ${segno(d)} punti.` : `${nome(chi)} ${segno(d)} punti (non si scende sotto zero).`; break; }
    case "doppio": S.doppio[chi] = true; mostra = "×2"; racconto = `La prossima risposta giusta di ${nome(chi)} vale doppio.`; break;
    case "scudo": S.scudo[chi] = true; mostra = "🛡"; racconto = `${nome(chi)} è protetta dal prossimo attacco.`; break;
    case "nulla": mostra = "0"; racconto = "Niente punti: tocca alla squadra dopo."; break;
    case "ruba": { const t = bersaglio(chi, "testa"); mostra = segno(v);
      if(!conScudo(t)){ const preso = -cambia(t, -v); cambia(chi, preso); voli[t] = -preso; voli[chi] = preso; racconto = preso ? `${nome(chi)} prende ${preso} punti a ${nome(t)}.` : `${nome(t)} non ha punti da prendere!`; } break; }
    case "regala": { const t = bersaglio(chi, "ultima"); const dato = -cambia(chi, -v); cambia(t, dato); voli[chi] = -dato; voli[t] = dato; mostra = segno(v);
      racconto = dato ? `${nome(chi)} regala ${dato} punti a ${nome(t)}.` : `${nome(chi)} non ha punti da regalare.`; break; }
    case "colpisci": { const t = bersaglio(chi, "testa"); mostra = segno(-v);
      if(!conScudo(t)){ const d = cambia(t, -v); voli[t] = d; racconto = `Fulmine su ${nome(t)}: ${segno(d)} punti.`; } break; }
    case "aiuta": { const t = bersaglio(chi, "ultima"); const d = cambia(t, v); voli[t] = d; mostra = segno(v); racconto = `${nome(t)} ${segno(d)} punti.`; break; }
    case "scambia": { const t = bersaglio(chi, "testa"); mostra = "⇄";
      if(!conScudo(t)){ const a = S.punti[chi], b = S.punti[t]; S.punti[chi] = b; S.punti[t] = a; voli[chi] = b - a; voli[t] = a - b;
        racconto = a === b ? `${nome(chi)} e ${nome(t)} hanno gli stessi punti: non cambia niente.` : `${nome(chi)} e ${nome(t)} si scambiano i punti!`; } break; }
  }
  carta.fatto = true;
  $("#rullo").innerHTML = parato ? icona("scudo", "ico-rullo") : esc(mostra);
  $("#racconto").textContent = racconto;
  const b = $(".velo [data-a]"); b.disabled = false; b.focus({preventScroll:true});
  salva(); disegnaSquadre(voli);
}

function passaTurno(){
  chiudiVelo();
  S.turno = (S.turno + 1) % S.squadre.length;
  if(S.aperte >= S.imp.caselle){ S.finita = true; salva(); mostraFine(); return; }
  salva(); disegnaSquadre(); disegnaTabellone();
  annuncia(`Tocca a ${S.squadre[S.turno].nome}.`);
  $("#tabellone .big:not(.aperto)")?.focus({preventScroll:true});
}

/* ===== tempo ===== */
function avviaTimer(sec){
  fermaTimer(); carta.restano = sec;
  const t = $("#timer"); if(t) t.textContent = sec;
  timerId = setInterval(() => {
    if(!carta) return fermaTimer();
    carta.restano--;
    const el = $("#timer"); if(el){ el.textContent = Math.max(0, carta.restano); el.classList.toggle("fine", carta.restano <= 5); }
    if(carta.restano <= 0){ fermaTimer(); suona("tempo"); annuncia("Tempo scaduto!"); }
  }, 1000);
}
function fermaTimer(){ if(timerId){ clearInterval(timerId); timerId = null; } }

/* ===== annullare ===== */
function annullaMossa(){
  if(!annulla.length){ annuncia("Non c'è niente da annullare."); return; }
  chiudiVelo();
  S = JSON.parse(annulla.pop()); salva();
  disegnaSquadre(); disegnaTabellone();
  annuncia("Ultima mossa annullata.");
}

/* ===== fine partita ===== */
function chiediFine(){
  if(carta) return;
  carta = {tipo:"conferma"};
  const el = velo(`<div class="conferma"><h2>Finire la partita adesso?</h2>
    <p class="nota" style="font-size:1.05rem">Si va alla classifica con i punti di adesso. Oppure si può tornare alle impostazioni: la partita resta salvata e si riprende dopo.</p>
    <div class="comandi"><button class="btn blu grande" type="button" data-a="classifica">Classifica finale</button>
      <button class="btn grande" type="button" data-a="impost">Impostazioni</button>
      <button class="btn grande" type="button" data-a="torna">Continua a giocare</button></div></div>`);
  el.querySelector('[data-a="classifica"]').addEventListener("click", () => { chiudiVelo(); fotografa(); S.finita = true; salva(); mostraFine(); });
  el.querySelector('[data-a="impost"]').addEventListener("click", () => { chiudiVelo(); mostraImpostazioni(); });
  el.querySelector('[data-a="torna"]').addEventListener("click", chiudiVelo);
  el.querySelector('[data-a="torna"]').focus();
}
function mostraFine(){
  chiudiVelo(); suona("fine");
  const ordine = S.squadre.map((s, i) => ({...s, p:S.punti[i]})).sort((a, b) => b.p - a.p);
  let pos = 0; ordine.forEach((s, k) => { if(k === 0 || s.p < ordine[k - 1].p) pos = k + 1; s.pos = pos; });
  const podio = [ordine[1], ordine[0], ordine[2]].filter(Boolean);
  const alt = s => ({1:200, 2:150, 3:110}[s.pos] || 90);
  radice().innerHTML = `<div class="fine">
    <h1>${ordine.filter(s => s.pos === 1).length > 1 ? "Pareggio al primo posto!" : `Primo posto: ${esc(ordine[0].nome)}!`}</h1>
    <div class="podio">${podio.map(s => `<div class="gradino" style="--sq:${s.c}"><b>${esc(s.nome)}</b><span>${s.p} punti</span><div class="blocco" style="height:${alt(s)}px">${s.pos}°</div></div>`).join("")}</div>
    ${ordine.length > 3 ? `<ul class="altri">${ordine.slice(3).map(s => `<li style="--sq:${s.c}">${s.pos}° ${esc(s.nome)} · ${s.p}</li>`).join("")}</ul>` : ""}
    <div class="riquadro"><h2>Da ripassare</h2>
      ${S.sbagliate.length ? `<ol class="ripasso">${S.sbagliate.map(i => `<li><b>${esc(DATI.domande[i].d)}</b><span>${esc(DATI.domande[i].r)}</span></li>`).join("")}</ol>` : `<p class="nota" style="font-size:1.05rem">Nessuna domanda sbagliata al primo colpo: bravissimi!</p>`}
    </div>
    <div class="azioni" style="justify-content:center">
      <button class="btn blu grande" type="button" id="ancora">Gioca ancora</button>
      <button class="btn grande" type="button" id="annulla-fine">↶ Annulla l'ultima mossa</button>
      <a class="btn grande" href="index.html">Torna a Eureka! Lab</a>
    </div>
  </div>`;
  $("#ancora").addEventListener("click", () => { togli(K_PARTITA); mostraImpostazioni(); });
  $("#annulla-fine").addEventListener("click", () => { if(!annulla.length) return; S = JSON.parse(annulla.pop()); S.finita = false; salva(); mostraGioco(); });
  window.scrollTo(0, 0);
}

/* ===== schermo intero e tastiera ===== */
function schermoIntero(){
  try {
    if(document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  } catch {}
}
let cifre = "", cifreT = null;
document.addEventListener("keydown", e => {
  if(e.target.closest?.("input,textarea,select") || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if(k === "f"){ e.preventDefault(); schermoIntero(); return; }
  if(!S || !$("#tabellone") && !carta) return;
  if(k === "z"){ e.preventDefault(); annullaMossa(); return; }
  if(carta?.tipo === "d"){
    if(k === " "){ e.preventDefault(); azioneDomanda("mostra"); }
    else if(k === "g"){ e.preventDefault(); azioneDomanda("giusta"); }
    else if(k === "s"){ e.preventDefault(); azioneDomanda("sbagliata"); }
    else if(k === "enter" && carta.fase === "fatto"){ e.preventDefault(); azioneDomanda("avanti"); }
    return;
  }
  if(carta?.tipo === "p"){ if(k === "enter" && carta.fatto){ e.preventDefault(); passaTurno(); } return; }
  if(carta) { if(k === "escape") chiudiVelo(); return; }
  if(/^[0-9]$/.test(k) && $("#tabellone")){
    cifre += k; clearTimeout(cifreT); cifreT = setTimeout(() => { cifre = ""; }, 1500);
    annuncia("Bigliettino " + cifre);
  } else if(k === "enter" && cifre){
    e.preventDefault(); const n = +cifre - 1; cifre = "";
    if(n >= 0 && n < S.celle.length && !S.celle[n]) apri(n);
  }
});

/* ===== avvio ===== */
const st = document.createElement("style"); st.textContent = CSS; document.head.append(st);
if(!radice()){ const d = document.createElement("main"); d.id = "sfida"; d.className = "sf"; document.body.prepend(d); }
mostraImpostazioni();
})();
