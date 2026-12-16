import { defineConfig } from "vite";
import legacy from "@vitejs/plugin-legacy";
import fs from "node:fs";
import path from "node:path";

const SCRIPTS = [
  "js/config.js","js/state.js","js/core/utils.js","js/core/domain.js","js/ui/animations.js",
  "js/ui/feedback.js","js/ui/virtual-table.js","js/data/seed-data.js","js/data/cache.js",
  "js/data/loader.js","js/features/settings.js","js/features/filters.js",
  "js/features/dashboard/chart-theme.js","js/features/dashboard/chart-switcher.js",
  "js/features/dashboard/charts.js","js/features/dashboard/dashboard.js",
  "js/features/registry/columns.js","js/features/registry/bulk.js","js/features/registry/modal.js",
  "js/features/registry/table.js","js/features/vessels.js","js/features/calendar.js",
  "js/features/qa-import.js","js/features/admin/ports.js","js/features/admin/audit.js",
  "js/features/admin/backup.js","js/export/excel.js","js/export/report.js",
  "js/views/registry.js","js/views/tab-dashboard.js","js/views/tab-registry.js",
  "js/views/tab-calendar.js","js/views/tab-vessels.js","js/views/tab-qa.js",
  "js/views/modals-core.js","js/views/modals-tools.js","js/app.js"
];

export default defineConfig({
  base: "./",
  plugins: [{
    name: "bundle-classic",
    transformIndexHtml(html) {
      let out = html;
      for (const s of SCRIPTS) out = out.replace(new RegExp(`<script\\s+src="${s}"\\s*></script>\\s*`, "g"), "");
      return out.replace("</body>", `<script src="./assets/app.js"></script>\n</body>`);
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "assets/app.js", source: SCRIPTS.map(p => fs.readFileSync(path.resolve(p), "utf8")).join("\n") });
    }
  }, legacy({ targets: ["defaults", "not IE 11"] })]
});
