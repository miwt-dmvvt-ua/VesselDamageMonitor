function renderRegistryTable() {
  const tbody = document.getElementById("regTableBody"); if (!tbody) return;
  const { rows, page, pages, total } = paginateSlice(getFilteredIncidents(), state.filters.page, state.filters.pageSize);
  state.filters.page = page;
  document.getElementById("regCountBadge").textContent = `Знайдено: ${total} із ${state.incidents.length}`;
  document.getElementById("regPaginationInfo").textContent = `Стор. ${page} / ${pages}`;
  document.getElementById("regPrevPage").disabled = page <= 1; document.getElementById("regNextPage").disabled = page >= pages;

  if (!rows.length) { tbody.innerHTML = `<tr><td colspan="14" class="text-center text-muted py-4">Нічого не знайдено</td></tr>`; updateBulkBar(); return; }
  tbody.innerHTML = rows.map(inc => {
    const cas = [inc.casualties.killed?`<span class="badge bg-danger">Заг:${inc.casualties.killed}</span>`:"", inc.casualties.injured?`<span class="badge bg-warning text-dark">Пор:${inc.casualties.injured}</span>`:"", inc.casualties.missing?`<span class="badge bg-dark">Зник:${inc.casualties.missing}</span>`:""].filter(Boolean).join(" ") || `<span class="text-muted small">${inc.casualties.noCrew?"Без екіп.":"0"}</span>`;
    const cons = [inc.consequences.fire?`<span class="badge bg-danger bg-opacity-10 text-danger">Пожежа</span>`:"", inc.consequences.flooding?`<span class="badge bg-info bg-opacity-10 text-info">Вода</span>`:"", inc.consequences.pollution?`<span class="badge bg-secondary">Розлив</span>`:""].filter(Boolean).join(" ") || "—";
    return `<tr class="${rowClassForStatus(inc.status)}">
      <td class="no-print"><input type="checkbox" class="form-check-input reg-row-chk" data-id="${esc(inc.id)}" ${state.selectedIds.has(inc.id)?"checked":""}></td>
      <td class="col-seq tabular-nums fw-semibold">${inc.seq}<div class="small text-muted">${inc.year}</div></td>
      <td class="col-date text-nowrap">${inc.hasExactDate?fmtDate(inc.isoDate):inc.year+" р."}</td>
      <td class="col-vessel">
        <a href="#" class="fw-semibold text-decoration-none" data-action="edit-inc" data-id="${esc(inc.id)}">${esc(inc.vesselName)}</a>${inc.isRepeatVessel?`<span class="badge bg-warning text-dark ms-1">×</span>`:""}
        <div class="small text-muted d-flex align-items-center gap-1 flex-wrap mt-1">${inc.imo?`<span>IMO ${esc(inc.imo)} ·</span>`:""}${flagBadgeHtml(inc.flag)}</div>
      </td>
      <td class="col-category">${categoryBadgeHtml(inc.category)}</td>
      <td class="col-port"><div class="fw-medium">${esc(inc.port)}</div><div class="cell-clamp text-muted">${esc(inc.locationRaw)}</div></td>
      <td class="col-region small">${esc(inc.region)}</td>
      <td class="col-weapon"><span class="badge bg-light text-dark border">${esc(inc.weapon)}</span><div class="cell-clamp text-muted mt-1">${esc(inc.damageRaw)}</div></td>
      <td class="col-casualties">${cas}</td><td class="col-consequences">${cons}</td>
      <td class="col-status">${statusBadgeHtml(inc.status)}<div class="cell-clamp text-muted mt-1">${esc(inc.statusRaw)}</div></td>
      <td class="col-cargo"><div class="cell-clamp">${esc(inc.cargoRaw)||"—"}</div></td>
      <td class="col-measures"><div class="cell-clamp">${esc(inc.measuresRaw)||"—"}</div></td>
      <td class="no-print text-nowrap"><button type="button" class="btn btn-sm btn-outline-primary py-0 px-2" data-action="edit-inc" data-id="${esc(inc.id)}"><i class="bi bi-pencil"></i></button> <button type="button" class="btn btn-sm btn-outline-secondary py-0 px-2" data-action="open-vessel" data-key="${esc(inc.vesselKey)}"><i class="bi bi-clock-history"></i></button></td>
    </tr>`;
  }).join("");
  tbody.querySelectorAll(".reg-row-chk").forEach(cb => cb.addEventListener("change", () => { cb.checked ? state.selectedIds.add(cb.dataset.id) : state.selectedIds.delete(cb.dataset.id); updateBulkBar(); }));
  const allChk = document.getElementById("regSelectAll");
  if (allChk) { allChk.checked = rows.length && rows.every(r => state.selectedIds.has(r.id)); allChk.onchange = () => { rows.forEach(r => allChk.checked ? state.selectedIds.add(r.id) : state.selectedIds.delete(r.id)); renderRegistryTable(); }; }
  updateBulkBar();
}
