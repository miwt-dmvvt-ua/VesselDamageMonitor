const SUPABASE_DEFAULT_URL = "https://ogopbpmxpxjzvzktxder.supabase.co";
const SUPABASE_DEFAULT_KEY = "sb_publishable_TW3_RvzDwi2GTaTwFNQz9Q_u3wAwLiw";

const APP_CONFIG = {
  version: "2.2.0",
  defaultMode: "supabase",
  dbName: "vessel_damage_monitor_db",
  dbVersion: 1,
  storageKeys: {
    settings: "vdm_settings_v1",
    hiddenCols: "vdm_hidden_cols_v1",
    chartTypes: "vdm_chart_types_v2",
  },
};

const REG_COLS = [
  { key: "seq", label: "№ з/п", required: true },
  { key: "date", label: "Дата / Рік" },
  { key: "vessel", label: "Судно (IMO / Прапор)", required: true },
  { key: "category", label: "Категорія флоту" },
  { key: "port", label: "Порт / Локація" },
  { key: "region", label: "Регіон" },
  { key: "weapon", label: "Засіб / Причина" },
  { key: "casualties", label: "Постраждалі" },
  { key: "consequences", label: "Наслідки" },
  { key: "status", label: "Поточний стан" },
  { key: "cargo", label: "Вантаж" },
  { key: "measures", label: "Заходи" },
];

const FLEET_CATEGORIES = ["ТФ", "ДФ", "Інші", "ГТС / Буфер", "Поза АМПУ"];
const ATTACK_TYPES = ["БПЛА", "Ракета", "Артилерія / РСЗВ", "Міна / Підводний вибух", "Підрив Каховської ГЕС", "Захоплення", "Інше"];
const VESSEL_STATUSES = ["Затонуло / На ґрунті", "Аварійний стан / Без ходу", "Захоплено / Невідомо", "На плаву (в порту / відстій)", "Вийшло з порту / В експлуатації"];
const REGIONS = ["Велика Одеса", "Дунай", "Миколаїв / Ольвія", "Херсон / Дніпро", "Азов (Маріуполь / Бердянськ)", "Морський коридор / ВМЕЗ", "Інше"];
