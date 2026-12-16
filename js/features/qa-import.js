function renderQaTab() {
  const rb = document.getElementById("qaReconBody"), le = document.getElementById("qaIssuesList");
  if (rb) {
    const ent = Object.values(state.sheetMeta || {});
    rb.innerHTML = ent.length ? ent.map(m => {
      const diff = m.declaredTotal != null ? m.actualRows - m.declaredTotal : 0;
      return `<tr><td class="fw-semibold">${esc(m.sheet)}</td><td>${esc(m.asOf||"—")}</td><td>${m.declaredTotal??"—"}</td><td>${m.actualRows}</td><td>${m.declaredMerchant??"—"}</td><td>${diff===0?`<span class="badge bg-success">OK</span>`:`<span class="badge bg-danger">Різниця ${diff}</span>`}</td></tr>`;
    }).join("") : `<tr><td colspan="6" class="text-center text-muted">Завантажте .xlsx для звірки 5 аркушів</td></tr>`;
  }
  if (le) {
    le.innerHTML = state.qaIssues.map(q => `<div class="alert alert-${esc(q.severity)} py-2 px-3 mb-2"><div class="fw-semibold small">[${esc(q.sheet)}] ${esc(q.title)}</div><div class="small">${esc(q.detail)}</div></div>`).join("") || `<div class="alert alert-success small">Аномалій не виявлено!</div>`;
  }
}

async function handleXlsxUpload(file) {
  if (!file || !window.ExcelJS) return showToast("ExcelJS не завантажено", "danger");
  showLoading("Імпорт Excel…");
  try {
    const wb = new ExcelJS.Workbook(); await wb.xlsx.load(await file.arrayBuffer());
    const metaMap = {}, snapMap = {}; let primary = [];
    const gv = c => { const v = c?.value; if (v==null) return ""; if (v instanceof Date) return v.toLocaleDateString("uk-UA"); if (typeof v==="object") return v.richText?v.richText.map(r=>r.text).join(""):String(v.result??v.text??""); return String(v); };
    const gf = c => { const a = c?.fill?.fgColor?.argb; return a ? ("#"+(a.length===8&&a.startsWith("FF")?a.slice(2):a)).toUpperCase() : ""; };
    const fMap = {"#E2F0D9":"ТФ","#FFF2CC":"ДФ","#FBE5D6":"Інші","#B4C7E7":"Поза АМПУ","#D0CECE":"ГТС / Буфер"};

    wb.eachSheet(ws => {
      let yr = parseInt((ws.name.match(/(202\d)/)||[])[1]||"2022",10), mon = ""; const recs = [];
      const meta = { sheet: ws.name, declaredTotal: null, declaredMerchant: null, asOf: "", actualRows: 0 };
      ws.eachRow({ includeEmpty: false }, (row, rNum) => {
        if (rNum <= 3) return;
        const cA = row.getCell(1), cB = row.getCell(2);
        const aOwn = cA.isMerged && cA.master !== cA ? "" : gv(cA).trim();
        // Ігноруємо горизонтально об'єднані рядки A:H (заголовки місяців у форматі дати)
        const bIsFromA = cB.isMerged && cB.master === cA;
        const bVal = bIsFromA ? "" : gv(cB).trim();

        if (aOwn.toUpperCase().startsWith("СТАНОМ НА")) { meta.asOf = aOwn; return; }
        if (aOwn.toUpperCase().includes("ВСЬОГО СУДЕН")) { const m=bVal.match(/\d+/); if(m) meta.declaredTotal=parseInt(m[0],10); return; }
        if (aOwn.toUpperCase().includes("ТОРГ") && aOwn.toUpperCase().includes("ФЛОТ")) { const m=bVal.match(/\d+/); if(m) meta.declaredMerchant=parseInt(m[0],10); return; }
        const ym = aOwn.match(/^(202\d)\s*рік$/i); if (ym) { yr = parseInt(ym[1],10); mon=""; return; }
        if (aOwn && !bVal && !/^\d{1,3}\s*[-–.]?$/.test(aOwn)) { mon = aOwn; return; }

        // Номер з/п — лише коротке ціле число (1..999), не дата (01.08.2025)
        const sm = aOwn.match(/^(\d{1,3})\s*[-–.]?$/);
        if (sm && bVal) {
          recs.push({ id:`${ws.name}:${rNum}:${sm[1]}`, sheet:ws.name, seq:parseInt(sm[1],10), year:yr, monthLabel:mon, vesselRaw:bVal, cargoRaw:gv(row.getCell(3)).trim(), locationRaw:gv(row.getCell(4)).trim(), damageRaw:gv(row.getCell(5)).trim(), casualtiesRaw:gv(row.getCell(6)).trim(), measuresRaw:gv(row.getCell(7)).trim(), statusRaw:gv(row.getCell(8)).trim(), categoryFromColor:fMap[gf(cB)]||(gf(row.getCell(4))==="#B4C7E7"?"Поза АМПУ":""), isKakhovka:gf(row.getCell(5))==="#FFC000", statusFill:gf(row.getCell(8)) });
        } else if (recs.length && cA.isMerged && cA.master !== cA) {
          const exE = gv(row.getCell(5)).trim(), exF = gv(row.getCell(6)).trim();
          if (exE && !recs[recs.length-1].damageRaw.includes(exE)) recs[recs.length-1].damageRaw += "\n"+exE;
          if (exF && !recs[recs.length-1].casualtiesRaw.includes(exF)) recs[recs.length-1].casualtiesRaw += "\n"+exF;
        }
      });
      meta.actualRows = recs.length; metaMap[ws.name] = meta; snapMap[ws.name] = recs;
      if (ws.name === "Загальна" || !primary.length) primary = recs;
    });
    state.incidents = primary.map(enrichIncident); state.sheetMeta = metaMap; state.sheetSnapshots = snapMap;
    logAudit("Імпорт XLSX", file.name, `${primary.length} записів`); await persistCurrentDataset({ replaceAll: true, saveQa: true }); showToast(`Імпортовано ${primary.length} записів`);
  } catch (e) { showToast("Помилка XLSX: " + e.message, "danger"); } finally { hideLoading(); }
}
