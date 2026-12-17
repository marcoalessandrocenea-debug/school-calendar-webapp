// Ricava il testo dal file, tutto dentro il browser
pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

async function leggiFile(file) {
  const nome = file.name.toLowerCase();
  if (nome.endsWith(".pdf")) {
    const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false }).promise;
    let testo = "";
    for (let n = 1; n <= pdf.numPages; n++) {
      const pagina = await (await pdf.getPage(n)).getTextContent();
      testo += pagina.items.map(x => x.str + (x.hasEOL ? "\n" : "")).join("") + "\n";
    }
    return testo;
  }
  if (nome.endsWith(".docx"))
    return (await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() })).value;
  if (nome.endsWith(".txt")) return file.text();
  throw new Error("Formato non supportato: usa PDF, DOCX o TXT.");
}
