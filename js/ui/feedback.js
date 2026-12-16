function showLoading(t = "Завантаження…") { const tx = document.getElementById("loadingText"), ov = document.getElementById("loadingOverlay"); if (tx) tx.textContent = t; if (ov) ov.classList.add("show"); }
function hideLoading() { document.getElementById("loadingOverlay")?.classList.remove("show"); }
function showToast(msg, type = "success") {
  const el = document.getElementById("appToast"), b = document.getElementById("appToastBody");
  if (!el || !b) return;
  el.className = `toast align-items-center text-bg-${type} border-0`; b.textContent = msg;
  bootstrap.Toast.getOrCreateInstance(el, { delay: 3000 }).show();
}
function confirmDialog(title, msg) {
  return new Promise((res) => {
    const mEl = document.getElementById("confirmModal");
    if (!mEl) return res(window.confirm(msg));
    document.getElementById("confirmModalTitle").textContent = title;
    document.getElementById("confirmModalBody").textContent = msg;
    const ok = document.getElementById("confirmModalOk"), m = bootstrap.Modal.getOrCreateInstance(mEl);
    let done = false;
    const onOk = () => { done = true; off(); m.hide(); res(true); };
    const onHide = () => { if (!done) res(false); off(); };
    const off = () => { ok.removeEventListener("click", onOk); mEl.removeEventListener("hidden.bs.modal", onHide); };
    ok.addEventListener("click", onOk); mEl.addEventListener("hidden.bs.modal", onHide); m.show();
  });
}
