function exportPdfReport() {
  if (!window.pdfMake) return showToast("pdfMake не завантажено", "danger");
  const rows = getFilteredIncidents();
  const k = rows.reduce((s,x)=>s+x.casualties.killed,0), inj = rows.reduce((s,x)=>s+x.casualties.injured,0), sunk = rows.filter(x=>x.status==="Затонуло / На ґрунті").length;
  const body = [["№","Дата","Судно / Прапор","Кат.","Порт","Засіб","Заг/Пор","Стан"]];
  rows.slice(0, 120).forEach(x => body.push([String(x.seq), x.hasExactDate?fmtDate(x.isoDate):String(x.year), `${x.vesselName} (${x.flag})`, x.category, x.port, x.weapon, `${x.casualties.killed}/${x.casualties.injured}`, x.status]));
  pdfMake.createPdf({
    pageSize: "A4", pageOrientation: "landscape",
    content: [
      { text: "ЗВЕДЕНА ДОВІДКА ЩОДО ПОШКОДЖЕНИХ СУДЕН УНАСЛІДОК ОБСТРІЛІВ РФ", fontSize: 13, bold: true, color: "#0f2744" },
      { text: `Дата: ${fmtDate(todayLocal())} | У вибірці: ${rows.length} інцидентів | Затонуло/на ґрунті: ${sunk} | Загиблих: ${k}, Поранених: ${inj}`, fontSize: 9, margin: [0, 4, 0, 10] },
      { table: { headerRows: 1, widths: [24,55,145,42,95,85,42,"*"], body }, layout: "lightHorizontalLines", fontSize: 8 }
    ]
  }).download(`Довідка_судна_${todayLocal()}.pdf`);
}
