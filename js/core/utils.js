function esc(v) {
  return v == null ? "" : String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}
function todayLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}
function fmtDate(iso) {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : (iso || "—");
}
function parseUkrDate(text, fallbackYear) {
  if (!text) return "";
  for (const m of String(text).matchAll(/(\d{1,2})\.(\d{1,2})\.(\d{2,5})/g)) {
    const dd = parseInt(m[1], 10), mm = parseInt(m[2], 10), yr = m[3];
    let yy = parseInt(yr, 10);
    if (yr.length === 5 && yr.startsWith("220")) yy = parseInt("20" + yr.slice(3), 10);
    else if (yr.length === 3 && yr.startsWith("0")) yy = parseInt("20" + yr.slice(1), 10);
    else if (yr === "202" && fallbackYear) yy = fallbackYear;
    else if (yr.length === 2) yy = 2000 + yy;
    if (mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31 && yy >= 2022 && yy <= 2050) {
      return `${yy}-${String(mm).padStart(2,"0")}-${String(dd).padStart(2,"0")}`;
    }
  }
  const iso = String(text).match(/(\d{4})-(\d{2})-(\d{2})/);
  return iso ? `${iso[1]}-${iso[2]}-${iso[3]}` : "";
}
function debounce(fn, ms = 180) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }
function downloadBlob(blob, filename) {
  const u = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = u; a.download = filename; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(u); a.remove(); }, 300);
}
function uid() { return "inc-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7); }
