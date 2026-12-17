const $ = s => document.querySelector(s);
let eventi = [];
try { eventi = JSON.parse(localStorage.getItem("eventi")) || []; } catch {}
let mostrato = new Date(), inModifica = null, trovati = [];
const salvaDati = () => localStorage.setItem("eventi", JSON.stringify(eventi));

function crea(tag, classe, testo) {
  const el = document.createElement(tag);
  el.className = classe || ""; el.textContent = testo || "";
  return el;
}

function disegna() {
  const a = mostrato.getFullYear(), m = mostrato.getMonth();
  $("#mese").textContent = mostrato.toLocaleDateString("it-IT", { month: "long", year: "numeric" });
  const g = $("#griglia");
  g.replaceChildren(..."Lun Mar Mer Gio Ven Sab Dom".split(" ").map(n => crea("div", "nome", n)));
  const vuoti = (new Date(a, m, 1).getDay() + 6) % 7; // si parte da lunedì
  for (let i = 0; i < vuoti; i++) g.append(crea("div", "giorno"));
  const giorni = new Date(a, m + 1, 0).getDate();
  for (let d = 1; d <= giorni; d++) {
    const data = `${a}-${due(m + 1)}-${due(d)}`;
    const cella = crea("div", "giorno", String(d));
    if (new Date(a, m, d).toDateString() === new Date().toDateString()) cella.classList.add("oggi");
    eventi.filter(e => e.data === data).sort((x, y) => x.inizio.localeCompare(y.inizio)).forEach(e => {
      const b = crea("button", "evento", `${e.inizio} ${e.titolo}`);
      b.title = e.titolo; b.onclick = () => apri(e);
      cella.append(b);
    });
    g.append(cella);
  }
}

function apri(e) {
  inModifica = e || null;
  const f = $("#modulo");
  f.reset();
  if (e) for (const c of f.querySelectorAll("input")) c.value = e[c.name] || "";
  $("#elimina").hidden = !e;
  $("#origine").textContent = e?.file ? `Da: ${e.file}` : "";
  $("#dialogo").returnValue = "";
  $("#dialogo").showModal();
}

$("#dialogo").onclose = () => {
  const azione = $("#dialogo").returnValue;
  if (azione === "salva") {
    const dati = Object.fromEntries(new FormData($("#modulo")));
    if (inModifica) Object.assign(inModifica, dati);
    else eventi.push({ id: crypto.randomUUID(), file: "", ...dati });
    mostrato = new Date(dati.data + "T12:00");
  } else if (azione === "elimina") eventi = eventi.filter(e => e !== inModifica);
  else return;
  salvaDati(); disegna();
};

function proponi(testo, file) {
  trovati = cercaEventi(testo, file);
  $("#stato").textContent = trovati.length ? `Date trovate: ${trovati.length}` : "Nessuna data trovata (se è una scansione, inserisci l’evento a mano).";
  $("#proposte").hidden = !trovati.length;
  $("#lista").replaceChildren(...trovati.map(e => {
    const riga = crea("div", "proposta");
    const scelta = crea("input"); scelta.type = "checkbox"; scelta.checked = true;
    riga.append(scelta);
    for (const [nome, tipo] of [["titolo","text"],["data","date"],["inizio","time"],["fine","time"]]) {
      const c = crea("input"); c.type = tipo; c.value = e[nome]; c.ariaLabel = nome;
      c.oninput = () => e[nome] = c.value;
      riga.append(c);
    }
    e.scelta = scelta;
    riga.append(crea("small", "", e.frase));
    return riga;
  }));
}

$("#file").onchange = async ev => {
  const f = ev.target.files[0];
  if (!f) return;
  $("#stato").textContent = "Lettura in corso…";
  try { proponi(await leggiFile(f), f.name); }
  catch (err) { $("#stato").textContent = "File non letto: " + err.message; }
  ev.target.value = "";
};
$("#analizza").onclick = () => proponi($("#testo").value, "e-mail");
$("#salva").onclick = () => {
  const scelti = trovati.filter(e => e.scelta.checked && e.data && e.titolo);
  scelti.forEach(({ scelta, frase, ...e }) => eventi.push({ id: crypto.randomUUID(), ...e }));
  if (scelti.length) mostrato = new Date(scelti[0].data + "T12:00");
  salvaDati(); disegna();
  $("#proposte").hidden = true;
  $("#stato").textContent = `Eventi salvati: ${scelti.length}`;
};
$("#annulla").onclick = () => { $("#proposte").hidden = true; $("#stato").textContent = ""; };
$("#nuovo").onclick = () => apri();
$("#prima").onclick = () => { mostrato = new Date(mostrato.getFullYear(), mostrato.getMonth() - 1, 1); disegna(); };
$("#dopo").onclick = () => { mostrato = new Date(mostrato.getFullYear(), mostrato.getMonth() + 1, 1); disegna(); };
disegna();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("service-worker.js");
