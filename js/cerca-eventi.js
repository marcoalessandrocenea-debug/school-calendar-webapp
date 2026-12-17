// Cerca date e orari nel testo con espressioni regolari (nessuna AI)
const MESI = ["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"];
const DATA = new RegExp(`\\b(\\d{1,2})(?:[/.-](\\d{1,2})[/.-](\\d{4})|\\s*°?\\s+(${MESI.join("|")})(?:\\s+(\\d{4}))?)`, "gi");
const ORARIO = /(?:dalle(?:\s+ore)?\s+(\d{1,2})(?:[:.](\d{2}))?\s+alle(?:\s+ore)?\s+(\d{1,2})(?:[:.](\d{2}))?)|(?:\bore\s+(\d{1,2})(?:[:.](\d{2}))?)/i;
const CATEGORIE = ["collegio docenti","consiglio di classe","scrutini","uscita didattica","assemblea","ricevimento","sciopero"];
const due = n => String(n).padStart(2, "0");
const ora = (h, m) => h && +h < 24 ? `${due(h)}:${m || "00"}` : "";

// Senza anno si usa l'anno scolastico in corso (settembre-agosto)
function annoScolastico(mese) {
  const oggi = new Date();
  const inizio = oggi.getMonth() >= 8 ? oggi.getFullYear() : oggi.getFullYear() - 1;
  return mese >= 9 ? inizio : inizio + 1;
}

function cercaEventi(testo, file) {
  const righe = testo.split(/\n+/).map(r => r.replace(/\s+/g, " ").trim()).filter(Boolean);
  const oggetto = righe.join("\n").match(/oggetto\s*:\s*(.+)/i)?.[1] || "";
  const categoria = CATEGORIE.find(c => testo.toLowerCase().includes(c)) || "altro";
  const eventi = [];
  righe.forEach((riga, i) => {
    // salta protocollo e riga "Città, data" dell'intestazione
    if (/\bprot\b|^[A-Za-zÀ-ú' ]+,\s*(lì\s*)?\d/i.test(riga)) return;
    for (const m of riga.matchAll(DATA)) {
      const giorno = +m[1];
      const mese = m[2] ? +m[2] : MESI.indexOf(m[4].toLowerCase()) + 1;
      const anno = +(m[3] || m[5] || annoScolastico(mese));
      if (new Date(anno, mese - 1, giorno).getDate() !== giorno || mese > 12) continue;
      const prossima = righe[i + 1] || "";
      const o = riga.match(ORARIO) || (!prossima.match(DATA) && prossima.match(ORARIO)) || [];
      eventi.push({
        titolo: (oggetto || riga).slice(0, 90),
        data: `${anno}-${due(mese)}-${due(giorno)}`,
        inizio: ora(o[1] || o[5], o[2] || o[6]),
        fine: ora(o[3], o[4]),
        luogo: "", classi: "", categoria, file, frase: riga
      });
    }
  });
  return eventi;
}
