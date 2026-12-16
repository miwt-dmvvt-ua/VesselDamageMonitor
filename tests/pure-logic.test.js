(function (root) {
  let utils, dom;
  if (typeof require === "function" && typeof module !== "undefined") {
    const fs = require("fs"), path = require("path"), vm = require("vm");
    const ctx = { console };
    vm.createContext(ctx);
    ["../js/core/utils.js", "../js/core/domain.js"].forEach(p => vm.runInContext(fs.readFileSync(path.join(__dirname, p), "utf8"), ctx));
    utils = ctx; dom = ctx;
  } else { utils = root; dom = root; }

const tests = [
    ["parseUkrDate: стандартна дата", () => utils.parseUkrDate("25.02.2022 ракета") === "2022-02-25"],
    ["parseUkrDate: виправлення одруківки 22023", () => utils.parseUkrDate("08.11.22023 влучання") === "2023-11-08"],
    ["parseUkrDate: виправлення одруківки 026", () => utils.parseUkrDate("03.10.026 пожежа") === "2026-10-03"],
    ["parseVesselIdentifiers: IMO та прапор", () => {
      const r = dom.parseVesselIdentifiers('т/х «KMAX RULER» (ІМО 9436642, прапор Ліберія)');
      return r.name === "KMAX RULER" && r.imo === "9436642" && r.flag === "Ліберія";
    }],
    ["normalizePortAndRegion: Дунай", () => dom.normalizePortAndRegion("причал №14 ДП «Ізмаїльський МТП»").region === "Дунай"],
    ["detectAttackType: Каховська ГЕС", () => dom.detectAttackType("підриву Каховської ГЕС", false) === "Підрив Каховської ГЕС"],
    ["parseCasualties: 1-н загинув та 2-а поранено", () => {
      const c = dom.parseCasualties("1-н член екіпажу загинув 2-а члени зазнали поранень", "");
      return c.killed === 1 && c.injured === 2 && c.missing === 0;
    }],
    ["parseCasualties: ПРК-02 та 10 поранених", () => {
      const c = dom.parseCasualties("«ПРК-02» зняв з аварійного судна 10 поранених осіб", "");
      return c.killed === 0 && c.injured === 10;
    }],
    ["parseCasualties: числівники словами та безвісти", () => {
      const c = dom.parseCasualties("загинуло два члени екіпажу; 1-н – зниклий безвісти", "");
      return c.killed === 2 && c.missing === 1;
    }],
  ];

  function runAll() {
    let passed = 0; const details = [];
    for (const [name, fn] of tests) {
      let ok = false; try { ok = Boolean(fn()); } catch { ok = false; }
      if (ok) passed++; details.push({ ok, msg: name });
    }
    return { total: tests.length, passed, failed: tests.length - passed, details };
  }
  if (typeof module !== "undefined" && require.main === module) {
    const r = runAll(); r.details.forEach(d => console.log((d.ok ? "✓ " : "✗ ") + d.msg));
    console.log(`\nРезультат: ${r.passed}/${r.total}`); process.exit(r.failed ? 1 : 0);
  }
  root.PureLogicTests = { runAll };
})(typeof window !== "undefined" ? window : globalThis);
