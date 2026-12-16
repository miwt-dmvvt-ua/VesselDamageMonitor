function animateNumber(el, target) {
  if (!el) return;
  const end = Number(target) || 0, start = parseInt(el.textContent.replace(/\D/g, ""), 10) || 0;
  if (start === end) { el.textContent = String(end); return; }
  const t0 = performance.now();
  (function step(now) {
    const p = Math.min(1, (now - t0) / 400);
    el.textContent = String(Math.round(start + (end - start) * (1 - Math.pow(1 - p, 3))));
    if (p < 1) requestAnimationFrame(step);
  })(t0);
}
