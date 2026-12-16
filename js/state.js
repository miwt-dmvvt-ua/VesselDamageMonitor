const state = {
  mode: "supabase", supabaseUrl: "", supabaseKey: "", client: null, operator: "",
  incidents: [], uniqueVessels: [], qaIssues: [], sheetMeta: {}, sheetSnapshots: {}, auditLog: [],
  selectedIds: new Set(), hiddenCols: new Set(["cargo", "measures"]),
  chartTypes: { timeline: "bar", ports: "hbar", weapons: "bar", categories: "bar", cargo: "hbar", severity: "hbar" },
  dashFilters: { year: "all", region: "all", onlyCasualties: false, onlyRepeat: false },
  filters: { search: "", year: "all", region: "all", port: "all", category: "all", weapon: "all", status: "all", onlyCasualties: false, onlySunken: false, onlyRepeat: false, sort: "chrono_desc", page: 1, pageSize: 50 },
  vesselFilters: { search: "", onlyMulti: false, onlySunken: false, region: "all" },
  charts: {}, calendar: null, calSelectedDay: null, lastSync: null,
};
