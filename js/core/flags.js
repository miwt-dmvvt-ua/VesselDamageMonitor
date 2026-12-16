/* Векторні SVG-прапори (працюють офлайн і на Windows без emoji-заглушок) */
const FLAG_SPECS = {
  "Україна": { code: "UA", svg: '<rect width="24" height="8" fill="#0057B7"/><rect y="8" width="24" height="8" fill="#FFD700"/>' },
  "Панама": { code: "PA", svg: '<rect width="24" height="16" fill="#fff"/><rect x="12" width="12" height="8" fill="#D21034"/><rect y="8" width="12" height="8" fill="#005293"/><circle cx="6" cy="4" r="1.8" fill="#005293"/><circle cx="18" cy="12" r="1.8" fill="#D21034"/>' },
  "Ліберія": { code: "LR", svg: '<rect width="24" height="16" fill="#BF0A30"/><path d="M0 3h24M0 7h24M0 11h24M0 15h24" stroke="#fff" stroke-width="1.4"/><rect width="10" height="8.5" fill="#002868"/><circle cx="5" cy="4.2" r="1.8" fill="#fff"/>' },
  "Палау": { code: "PW", svg: '<rect width="24" height="16" fill="#4AADD6"/><circle cx="10.5" cy="8" r="4.5" fill="#FFDE00"/>' },
  "Маршаллові о-ви": { code: "MH", svg: '<rect width="24" height="16" fill="#003893"/><polygon points="0,16 24,2 24,5" fill="#DD7500"/><polygon points="0,16 24,5 24,8" fill="#fff"/><circle cx="5" cy="4.5" r="2.2" fill="#fff"/>' },
  "Беліз": { code: "BZ", svg: '<rect width="24" height="16" fill="#171696"/><rect width="24" height="2" fill="#D90F19"/><rect y="14" width="24" height="2" fill="#D90F19"/><circle cx="12" cy="8" r="4" fill="#fff"/><circle cx="12" cy="8" r="2.6" fill="#3B823E"/>' },
  "Коморські о-ви": { code: "KM", svg: '<rect width="24" height="4" fill="#FFC61E"/><rect y="4" width="24" height="4" fill="#fff"/><rect y="8" width="24" height="4" fill="#CE1126"/><rect y="12" width="24" height="4" fill="#3A75C4"/><polygon points="0,0 11,8 0,16" fill="#3D8E33"/>' },
  "Сент-Кіттс і Невіс": { code: "KN", svg: '<rect width="24" height="16" fill="#009E49"/><polygon points="24,0 24,16 0,16" fill="#CE1126"/><path d="M0,16 L24,0" stroke="#FCD116" stroke-width="5.5"/><path d="M0,16 L24,0" stroke="#000" stroke-width="3.6"/><circle cx="8" cy="10.5" r="1.2" fill="#fff"/><circle cx="15" cy="5.5" r="1.2" fill="#fff"/>' },
  "Словаччина": { code: "SK", svg: '<rect width="24" height="5.3" fill="#fff"/><rect y="5.3" width="24" height="5.4" fill="#0B4EA2"/><rect y="10.7" width="24" height="5.3" fill="#EE1C25"/><rect x="5.5" y="4.5" width="4.5" height="6.5" rx="1.5" fill="#EE1C25" stroke="#fff" stroke-width="0.6"/>' },
  "Мальта": { code: "MT", svg: '<rect width="12" height="16" fill="#fff"/><rect x="12" width="12" height="16" fill="#CF142B"/><rect x="2.5" y="2" width="3" height="3" fill="#94A3B8"/>' },
  "Того": { code: "TG", svg: '<rect width="24" height="16" fill="#006A4E"/><rect y="3.2" width="24" height="3.2" fill="#FFCE00"/><rect y="9.6" width="24" height="3.2" fill="#FFCE00"/><rect width="10" height="9.6" fill="#D21034"/><circle cx="5" cy="4.8" r="1.8" fill="#fff"/>' },
  "Барбадос": { code: "BB", svg: '<rect width="8" height="16" fill="#00267F"/><rect x="8" width="8" height="16" fill="#FFC726"/><rect x="16" width="8" height="16" fill="#00267F"/><path d="M12,4.5 L12,11.5 M10,7 L12,5 L14,7" stroke="#000" stroke-width="1.2" fill="none"/>' },
  "Сан-Маріно": { code: "SM", svg: '<rect width="24" height="8" fill="#fff"/><rect y="8" width="24" height="8" fill="#5EB6E4"/><circle cx="12" cy="8" r="2.5" fill="#F59E0B"/>' },
  "Туреччина": { code: "TR", svg: '<rect width="24" height="16" fill="#E30A17"/><circle cx="9.5" cy="8" r="3.8" fill="#fff"/><circle cx="10.8" cy="8" r="3" fill="#E30A17"/><circle cx="14.2" cy="8" r="1.1" fill="#fff"/>' },
  "Гвінея-Бісау": { code: "GW", svg: '<rect x="8" width="16" height="8" fill="#FCD116"/><rect x="8" y="8" width="16" height="8" fill="#009E49"/><rect width="8" height="16" fill="#CE1126"/><circle cx="4" cy="8" r="1.7" fill="#000"/>' },
  "Молдова": { code: "MD", svg: '<rect width="8" height="16" fill="#0046AE"/><rect x="8" width="8" height="16" fill="#FFD200"/><rect x="16" width="8" height="16" fill="#CC092F"/><circle cx="12" cy="8" r="1.8" fill="#7C4A1E"/>' },
  "Росія": { code: "RU", svg: '<rect width="24" height="5.3" fill="#fff"/><rect y="5.3" width="24" height="5.4" fill="#0039A6"/><rect y="10.7" width="24" height="5.3" fill="#D52B1E"/>' },
  "Румунія": { code: "RO", svg: '<rect width="8" height="16" fill="#002B7F"/><rect x="8" width="8" height="16" fill="#FCD116"/><rect x="16" width="8" height="16" fill="#CE1126"/>' },
  "Вануату": { code: "VU", svg: '<rect width="24" height="8" fill="#D21034"/><rect y="8" width="24" height="8" fill="#009543"/><polygon points="0,0 10,8 0,16" fill="#000"/><path d="M0,0 L10,8 L0,16 M10,8 L24,8" stroke="#FDCE12" stroke-width="1.5" fill="none"/>' },
  "Тувалу": { code: "TV", svg: '<rect width="24" height="16" fill="#5B97B1"/><rect width="10" height="7" fill="#012169"/><path d="M0,3.5 h10 M5,0 v7" stroke="#C8102E" stroke-width="1.6"/><circle cx="18" cy="10" r="1" fill="#FFCE00"/><circle cx="21" cy="6" r="1" fill="#FFCE00"/><circle cx="15" cy="12" r="1" fill="#FFCE00"/>' },
  "Антигуа і Барбуда": { code: "AG", svg: '<rect width="24" height="16" fill="#CE1126"/><polygon points="0,0 24,0 12,16" fill="#000"/><polygon points="5,6.5 19,6.5 12,16" fill="#0072C6"/><polygon points="8.5,11 15.5,11 12,16" fill="#fff"/><circle cx="12" cy="6" r="2.2" fill="#FCD116"/>' },
  "Сомалі": { code: "SO", svg: '<rect width="24" height="16" fill="#4189DD"/><circle cx="12" cy="8" r="2.8" fill="#fff"/>' },
  "Науру": { code: "NR", svg: '<rect width="24" height="16" fill="#002B7F"/><rect y="7.2" width="24" height="1.6" fill="#FFC61E"/><circle cx="6.5" cy="12" r="1.8" fill="#fff"/>' },
  "Кайманові о-ви": { code: "KY", svg: '<rect width="24" height="16" fill="#012169"/><path d="M0,0 L10,7 M10,0 L0,7" stroke="#fff" stroke-width="1.5"/><path d="M0,3.5 h10 M5,0 v7" stroke="#C8102E" stroke-width="1.5"/><circle cx="17.5" cy="8.5" r="2.8" fill="#fff"/>' },
  "Сьєрра-Леоне": { code: "SL", svg: '<rect width="24" height="5.3" fill="#1EB53A"/><rect y="5.3" width="24" height="5.4" fill="#fff"/><rect y="10.7" width="24" height="5.3" fill="#0072C6"/>' },
  "Сент-Вінсент і Гренадіни": { code: "VC", svg: '<rect width="6" height="16" fill="#0072C6"/><rect x="6" width="12" height="16" fill="#FCD116"/><rect x="18" width="6" height="16" fill="#009E60"/><polygon points="10,6 11,8 10,10 9,8" fill="#009E60"/><polygon points="14,6 15,8 14,10 13,8" fill="#009E60"/><polygon points="12,9 13,11 12,13 11,11" fill="#009E60"/>' },
  "Бангладеш": { code: "BD", svg: '<rect width="24" height="16" fill="#006A4E"/><circle cx="10.5" cy="8" r="4.5" fill="#F42A41"/>' },
  "Камерун": { code: "CM", svg: '<rect width="8" height="16" fill="#007A5E"/><rect x="8" width="8" height="16" fill="#CE1126"/><rect x="16" width="8" height="16" fill="#FCD116"/><circle cx="12" cy="8" r="1.6" fill="#FCD116"/>' },
  "Камбоджа": { code: "KH", svg: '<rect width="24" height="16" fill="#032EA1"/><rect y="4" width="24" height="8" fill="#E00025"/><rect x="9" y="6" width="6" height="4" fill="#fff"/>' },
  "Сінгапур": { code: "SG", svg: '<rect width="24" height="8" fill="#EF3340"/><rect y="8" width="24" height="8" fill="#fff"/><circle cx="6.2" cy="4" r="2.3" fill="#fff"/><circle cx="7.2" cy="4" r="2" fill="#EF3340"/>' },
  "Танзанія": { code: "TZ", svg: '<rect width="24" height="16" fill="#1EB53A"/><polygon points="24,0 24,16 0,16" fill="#00A3DD"/><path d="M0,16 L24,0" stroke="#FCD116" stroke-width="5.5"/><path d="M0,16 L24,0" stroke="#000" stroke-width="3.6"/>' },
  "Домінікана": { code: "DO", svg: '<rect width="24" height="16" fill="#002D62"/><rect x="12" width="12" height="8" fill="#CE1126"/><rect y="8" width="12" height="8" fill="#CE1126"/><path d="M0,8 h24 M12,0 v16" stroke="#fff" stroke-width="2.6"/>' },
  "Словенія": { code: "SI", svg: '<rect width="24" height="5.3" fill="#fff"/><rect y="5.3" width="24" height="5.4" fill="#005DA4"/><rect y="10.7" width="24" height="5.3" fill="#ED1C24"/><rect x="4" y="3.5" width="3" height="3.5" fill="#005DA4"/>' },
  "Португалія": { code: "PT", svg: '<rect width="9" height="16" fill="#006600"/><rect x="9" width="15" height="16" fill="#FF0000"/><circle cx="9" cy="8" r="2.8" fill="#FF0"/>' },
  "Сан-Томе і Прінсіпі": { code: "ST", svg: '<rect width="24" height="16" fill="#12AD2B"/><rect y="4.5" width="24" height="7" fill="#FFCE00"/><polygon points="0,0 9,8 0,16" fill="#D21034"/><circle cx="13" cy="8" r="1.2" fill="#000"/><circle cx="18" cy="8" r="1.2" fill="#000"/>' },
  "Ліван": { code: "LB", svg: '<rect width="24" height="16" fill="#ED1C24"/><rect y="4" width="24" height="8" fill="#fff"/><polygon points="12,5 14.5,10.5 9.5,10.5" fill="#00A651"/>' },
  "Гонконг": { code: "HK", svg: '<rect width="24" height="16" fill="#DE2910"/><circle cx="12" cy="8" r="3.4" fill="#fff"/>' },
  "Багамські острови": { code: "BS", svg: '<rect width="24" height="16" fill="#00778B"/><rect y="5.3" width="24" height="5.4" fill="#FFC72C"/><polygon points="0,0 10,8 0,16" fill="#000"/>' },
  "Острів Мен": { code: "IM", svg: '<rect width="24" height="16" fill="#CF142B"/><circle cx="12" cy="8" r="3" fill="#fff"/><circle cx="12" cy="8" r="1.4" fill="#CF142B"/>' },
  "Сербія": { code: "RS", svg: '<rect width="24" height="5.3" fill="#C6363C"/><rect y="5.3" width="24" height="5.4" fill="#0C4076"/><rect y="10.7" width="24" height="5.3" fill="#fff"/><rect x="5.5" y="4.5" width="3.5" height="5.5" fill="#C6363C" stroke="#FFD700" stroke-width="0.6"/>' },
  "О-ви Кука": { code: "CK", svg: '<rect width="24" height="16" fill="#012169"/><path d="M0,3.5 h10 M5,0 v7" stroke="#C8102E" stroke-width="1.6"/><circle cx="17.5" cy="8" r="4" fill="none" stroke="#fff" stroke-width="1.2" stroke-dasharray="1.5 1.5"/>' },
};

function flagSvgHtml(flagName) {
  const spec = FLAG_SPECS[flagName];
  if (!spec) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 16" width="20" height="14" title="Прапор не вказано" style="border-radius:2px;box-shadow:0 0 0 1px rgba(15,23,42,.18);vertical-align:-2px;flex-shrink:0;"><rect width="24" height="16" fill="#E2E8F0"/><path d="M6,3 v10 M6,4 h9 l-2,2.5 l2,2.5 h-9" stroke="#64748B" stroke-width="1.3" fill="none"/></svg>';
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 16" width="20" height="14" aria-label="${esc(spec.code)}" style="border-radius:2px;box-shadow:0 0 0 1px rgba(15,23,42,.2);vertical-align:-2px;flex-shrink:0;">${spec.svg}</svg>`;
}

function flagBadgeHtml(flagName, showText = true) {
  const label = flagName || "Не вказано";
  return `<span class="d-inline-flex align-items-center gap-1 text-nowrap" title="${esc(label)}">${flagSvgHtml(label)}${showText ? `<span>${esc(label)}</span>` : ""}</span>`;
}
