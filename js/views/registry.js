const Views = {
  tabs: [], modals: [],
  addTab(id, html) { this.tabs.push({ id, html }); },
  addModal(html) { this.modals.push(html); },
  mount() {
    document.getElementById("tabContent").innerHTML = this.tabs.map((t, i) => `<div class="tab-pane fade ${i===0?"show active":""}" id="${t.id}">${t.html}</div>`).join("");
    document.getElementById("modalsHost").innerHTML = this.modals.join("\n");
  }
};
