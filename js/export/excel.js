async function exportFullWorkbook() {
  if (!window.ExcelJS) return showToast("ExcelJS не завантажено", "danger");
  showLoading("Експорт 5-аркушевої книги Excel…");
  try {
    const wb = new ExcelJS.Workbook();
    const specs = [
      ["Загальна", state.incidents],
      ["2025", state.incidents.filter(x => x.year === 2025)],
      ["2025-Дунай", state.incidents.filter(x => x.year === 2025 && x.region === "Дунай")],
      ["2026", state.incidents.filter(x => x.year === 2026)],
      ["2026-Дунай", state.incidents.filter(x => x.year === 2026 && x.region === "Дунай")],
    ];
    const catColors = { "ТФ":"FFE2F0D9", "ДФ":"FFFFF2CC", "Інші":"FFFBE5D6", "Поза АМПУ":"FFB4C7E7", "ГТС / Буфер":"FFD0CECE" };
    const hdrs = ["№ з/п","Судно (назва, тип, ІМО номер, прапор)","Вантаж","Місцезнаходження судна (порт, причал)","Час, дата, причини та характер пошкоджень","Наявність та ступінь постраждалих","Заходи щодо відновлення","Поточний стан та місцезнаходження"];
    for (const [name, list] of specs) {
      const ws = wb.addWorksheet(name, { pageSetup: { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 }, views: [{ state: "frozen", ySplit: 3 }] });
      ws.addRow(["Інформація щодо суден, які зазнали пошкоджень у результаті обстрілів рф"]).font = { name: "Times New Roman", size: 12, bold: true };
      const leg = ws.addRow(["ТФ судна вантажного флоту","ДФ судна допоміжного флоту","інші плавзасоби","поза межами АМПУ","підрив Каховської ГЕС","ГТС"]);
      ["FFE2F0D9","FFFFF2CC","FFFBE5D6","FFB4C7E7","FFFFC000","FFD0CECE"].forEach((c,i) => leg.getCell(i+1).fill = { type:"pattern", pattern:"solid", fgColor:{ argb:c } });
      const hr = ws.addRow(hdrs);
      hr.eachCell(c => { c.font = { name:"Times New Roman", size:10, bold:true, color:{ argb:"FFFFFFFF" } }; c.fill = { type:"pattern", pattern:"solid", fgColor:{ argb:"FF0F2744" } }; c.alignment = { wrapText:true, vertical:"middle", horizontal:"center" }; });
      let lastY = null;
      list.forEach(inc => {
        if (name === "Загальна" && inc.year !== lastY) {
          const yr = ws.addRow([`${inc.year} рік`]); yr.getCell(1).fill = { type:"pattern", pattern:"solid", fgColor:{ argb:"FF92D050" } }; yr.getCell(1).font = { bold:true, name:"Times New Roman" }; lastY = inc.year;
        }
        const r = ws.addRow([inc.seq, inc.vesselRaw, inc.cargoRaw, inc.locationRaw, inc.damageRaw, inc.casualtiesRaw, inc.measuresRaw, inc.statusRaw]);
        r.eachCell({ includeEmpty:true }, (c, idx) => {
          c.font = { name:"Times New Roman", size:9 }; c.alignment = { wrapText:true, vertical:"top" };
          c.border = { top:{style:"thin"}, left:{style:"thin"}, bottom:{style:"thin"}, right:{style:"thin"} };
          if (idx === 2 && catColors[inc.category]) c.fill = { type:"pattern", pattern:"solid", fgColor:{ argb:catColors[inc.category] } };
          if (idx === 5 && inc.weapon === "Підрив Каховської ГЕС") c.fill = { type:"pattern", pattern:"solid", fgColor:{ argb:"FFFFC000" } };
          if (idx === 8 && inc.status === "Затонуло / На ґрунті") c.fill = { type:"pattern", pattern:"solid", fgColor:{ argb:"FFD0CECE" } };
        });
      });
      ws.addRow([]);
      ws.addRow(["ВСЬОГО СУДЕН", list.length]);
      ws.addRow(["з них торг. флот", list.filter(x => x.category === "ТФ").length]);
      [7,34,20,24,42,26,26,30].forEach((w,i) => ws.getColumn(i+1).width = w);
    }
    const buf = await wb.xlsx.writeBuffer();
    downloadBlob(new Blob([buf], { type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), `Пошкоджені_судна_${todayLocal()}.xlsx`);
    showToast("Excel-звіт сформовано (5 аркушів)");
  } finally { hideLoading(); }
}
async function exportFilteredExcel() {
  if (!window.ExcelJS) return;
  const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet("Вибірка");
  ws.addRow(["№","Рік","Дата","Судно","IMO","Прапор","Категорія","Порт","Регіон","Засіб","Загиблі","Поранені","Стан"]);
  getFilteredIncidents().forEach(x => ws.addRow([x.seq,x.year,fmtDate(x.isoDate),x.vesselName,x.imo,x.flag,x.category,x.port,x.region,x.weapon,x.casualties.killed,x.casualties.injured,x.status]));
  downloadBlob(new Blob([await wb.xlsx.writeBuffer()], { type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), `Вибірка_суден_${todayLocal()}.xlsx`);
}
