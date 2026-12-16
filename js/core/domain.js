function parseVesselIdentifiers(vesselRaw) {
  const raw = String(vesselRaw || "").replace(/\s+/g, " ").trim();
  const imoM = raw.match(/(?:IMO|ІМО|ИМО)[\s:№-]*?(\d{6,7})/i);
  const mmsiM = raw.match(/(?:MMSI|ММSI|MMSA)[\s:№-]*?(\d{9})/i);

  let flag = "Не вказано";
  const fm = raw.match(/(?:прапор|прап\.?|пр\.?)[\s:—-]*([А-ЯІЇЄҐA-Za-z&'\s-]+?)(?=[,);\n]|$)/i);
  if (fm) {
    flag = fm[1].replace(/судновласник.*/i, "").replace(/порт приписки.*/i, "").replace(/агент.*/i, "").trim();
    const map = {
      "ПАНАМА":"Панама","ПАНAМА":"Панама","MOLDOVA":"Молдова","УКРАЇНА":"Україна",
      "COMOROS":"Коморські о-ви","КОМОРСЬКІ ОСТРОВИ":"Коморські о-ви","КОМОРСЬКІ О-ВИ":"Коморські о-ви",
      "ST. KITTIS & NEVIS":"Сент-Кіттс і Невіс","СЕНТ-КІТТС І НЕВІС":"Сент-Кіттс і Невіс",
      "СЛОВАКІЯ":"Словаччина","СЛОВАЧЧИНА":"Словаччина","ТУРЕЧИНА":"Туреччина","ТУРЕЧЧИНА":"Туреччина",
      "ДОМІНІКАНО":"Домінікана","РОСІЙСЬКА ФЕДЕРАЦІЯ":"Росія","РОСІЯ":"Росія",
      "ANTIGUA&BARBUDA":"Антигуа і Барбуда","АНТИГУА І БАРБУДА":"Антигуа і Барбуда",
      "САН МАРІНО":"Сан-Маріно","САН-МАРІНО":"Сан-Маріно","САН-МАРИНО":"Сан-Маріно",
      "МАРШАЛОВІ ОСТРОВИ":"Маршаллові о-ви","МАРШАЛОВІ О-ВИ":"Маршаллові о-ви",
      "САН-ТОМЕ ПРІНСІПІ":"Сан-Томе і Прінсіпі","ОСТРІВ МЕН":"Острів Мен","О-ВИ КУКА":"О-ви Кука",
      "БАГАМСЬКІ ОСТРОВИ":"Багамські острови","КАЙМАНОВІ О-ВИ":"Кайманові о-ви",
      "СЬЄРРА-ЛЕОНЕ":"Сьєрра-Леоне","СЕНТ-ВІНСЕНТ І ГРЕНАДІНИ":"Сент-Вінсент і Гренадіни",
      "ГВІНЕЯ-БІСАУ":"Гвінея-Бісау","ЛІБЕРІЯ":"Ліберія"
    };
    flag = map[flag.toUpperCase()] || (flag.length > 2 ? flag[0].toUpperCase() + flag.slice(1) : "Не вказано");
  }

  // Інференція прапора України для державного, портового та річкового флоту, якщо поле «прапор» пропущено
  if (flag === "Не вказано") {
    const low = raw.toLowerCase();
    if (low.includes("ампу") || low.includes("удп") || low.includes("мтп") || low.includes("укрзалізниц") || low.includes("укррічфлот") || low.includes("держгідрографі") || low.includes("нібулон") || low.includes("дунайсудо") || low.includes("дунайсудно") || low.includes("краншип") || low.includes("sru") || low.includes("rsu") || low.includes("приписки одеса") || low.includes("спк-") || low.includes("плк ") || low.includes("пс-361") || low.includes("дм-") || low.includes("прп-52") || low.includes("маріуполець") || low.includes("даніс") || low.includes("рб-23") || low.includes("шляховик") || low.includes("орлик") || low.includes("еколог") || low.includes("одесос") || low.includes("савєльєв") || low.includes("яковцев") || low.includes("іванов") || low.includes("срібний") || low.includes("нарзан") || low.includes("туман") || low.includes("сакен") || low.includes("буран-2") || low.includes("стребко") || low.includes("планета") || low.includes("эллада") || low.includes("дунай") || low.includes("киевская")) {
      flag = "Україна";
    }
  }

  // Назву беремо ТІЛЬКИ до дужок або службових слів (агент/оператор/судновласник), щоб «АРНІКА ШІПІНГ СЕРВІС» не перекривав судно
  const head = raw.split("(")[0].replace(/(?:морський\s+агент|агент|портовий\s+оператор|судновласник|власник)\b.*/i, "").trim();
  const qM = head.match(/[«"]([^»"]+)[»"]/);
  const name = qM
    ? qM[1].trim()
    : head.replace(/^(?:т[\/\\]х|судно-паром|судно|танкер|суховантаж|контейнеровоз|балкер|буксир-штовхач|портовий буксир|морський буксир|річковий буксир|буксир|м\/б|несамохідна баржа|самохідна баржа|баржа-проставка|баржа|плавкран|плавучий кран|плавпричал|плавучий причал|ліхтер|земснаряд|шаланда|газовоз|лоцманський катер|ЛК|промірочний катер|водолазний бот|водоналивне судно|пошуково-рятувальне судно|мале гідрографічне судно|МГС|катер|паром|криголам)\s*/i, "").trim();

  return { name: name || head.slice(0, 40) || raw.slice(0, 40), imo: imoM ? imoM[1] : "", mmsi: mmsiM ? mmsiM[1] : "", flag };
}

function matchPortString(s) {
  const low = String(s || "").toLowerCase();
  if (!low.trim()) return null;
  if ((low.includes("коридор") || low.includes("траверз") || low.includes("в(м)ез") || low.includes("територіальн") || low.includes("одеської банки") || low.includes("координатами")) && !low.includes("причал №") && !low.includes("біля причалу")) {
    return { port: "Морський коридор / ВМЕЗ", region: "Морський коридор / ВМЕЗ" };
  }
  if (low.includes("ізмаїл") || low.includes("ізмф") || low.includes("ізммтп") || low.includes("дунайсудно") || low.includes("85 км") || low.includes("86 км") || low.includes("87 км") || low.includes("галактика") || low.includes("майстербуд") || low.includes("трайтон")) return { port: "МП Ізмаїл", region: "Дунай" };
  if (low.includes("рені") || low.includes("рмтп")) return { port: "МП Рені", region: "Дунай" };
  if (low.includes("бистре") || low.includes("усть-дунай") || low.includes("базарчук") || low.includes("вилкове") || low.includes("дунай") || low.includes("суліни")) return { port: "Усть-Дунайськ / Бистре", region: "Дунай" };
  if (low.includes("орлівка")) return { port: "ПК Орлівка", region: "Дунай" };
  if (low.includes("білгород-дністр") || low.includes("бдф") || low.includes("бугаз")) return { port: "МП Білгород-Дністровський", region: "Велика Одеса" };
  if (low.includes("чорноморськ") || low.includes("чф дп") || low.includes("чмп") || low.includes("ісрз") || low.includes("мтпч") || low.includes("рибний порт") || low.includes("чмрп") || low.includes("рисоіл") || low.includes("трансбалк") || low.includes("чономорськ") || low.includes("фрам")) return { port: "МП Чорноморськ", region: "Велика Одеса" };
  if (low.includes("південн") || low.includes("пф дп") || low.includes("тіс") || low.includes("борів") || low.includes("опз")) return { port: "МП Південний", region: "Велика Одеса" };
  if (low.includes("одес") || low.includes("оф дп") || low.includes("354") || low.includes("355") || low.includes("ланжерон") || low.includes("бруклін")) return { port: "МП Одеса", region: "Велика Одеса" };
  if (low.includes("ольвія") || low.includes("кютермінал") || low.includes("євровнешторг")) return { port: "СМП Ольвія", region: "Миколаїв / Ольвія" };
  if (low.includes("миколаїв") || low.includes("ніка-тера") || low.includes("ніка тера") || low.includes("океан") || low.includes("мф дп") || low.includes("нібулон") || low.includes("дніпро-буз") || low.includes("глинозем")) return { port: "МП Миколаїв", region: "Миколаїв / Ольвія" };
  if (low.includes("очаків") || low.includes("кінбур")) return { port: "Очаків / Лиман", region: "Миколаїв / Ольвія" };
  if (low.includes("херсон") || low.includes("хмтп")) return { port: "МП Херсон", region: "Херсон / Дніпро" };
  if (low.includes("кам") || low.includes("нікопол")) return { port: "р/п Кам'янське (Нікополь)", region: "Херсон / Дніпро" };
  if (low.includes("маріупол")) return { port: "МП Маріуполь", region: "Азов (Маріуполь / Бердянськ)" };
  if (low.includes("бердянськ")) return { port: "МП Бердянськ", region: "Азов (Маріуполь / Бердянськ)" };
  return null;
}

function normalizePortAndRegion(loc, dmg, cargo) {
  return matchPortString(loc) || matchPortString(`${loc || ""} ${cargo || ""} ${dmg || ""}`) || { port: loc ? String(loc).slice(0, 32) : "Не визначено", region: "Інше" };
}

function detectAttackType(damageRaw, isKakhovka) {
  const low = String(damageRaw || "").toLowerCase();
  if (isKakhovka || low.includes("каховськ")) return "Підрив Каховської ГЕС";
  if (low.includes("бпла") || low.includes("дрон")) return "БПЛА";
  if (low.includes("ракет") || low.includes("баліст") || low.includes("х-31")) return "Ракета";
  if ((low.includes("підрив") && low.includes("мін")) || low.includes("підводн") || low.includes("на міні") || low.includes("невідомого предмета") || low.includes("пролунав вибух")) return "Міна / Підводний вибух";
  if (low.includes("артилер") || low.includes("артилле") || low.includes("міномет") || low.includes("залпового вогню") || low.includes("снаряд")) return "Артилерія / РСЗВ";
  if (low.includes("висадки") || low.includes("захоплен")) return "Захоплення";
  return "Інше";
}

function parseCasualties(casualtiesRaw, damageRaw) {
  let txt = (String(casualtiesRaw || "") + "\n" + String(damageRaw || "")).toLowerCase();
  const noCrew = txt.includes("без екіпажу") || txt.includes("екіпаж відсутн") || txt.includes("екіпажу на борту судна немає");

  txt = txt
    .replace(/\d{1,2}\.\d{1,2}\.\d{2,5}/g, " ")
    .replace(/\d{1,2}:\d{2}/g, " ")
    .replace(/\b\d{4}\s*р\.?\s*н\.?/g, " ")
    .replace(/(?:прк|плрк|лікарн[а-яіїєґ']*|причал[а-яіїєґ']*|трюм[а-яіїєґ']*|№)\s*[-–—№]?\s*\d+|\b\d+\s*класу/gi, " ")
    .replace(/врятовано\s+\d+\s+з\s+\d+\s+член[а-яіїєґ']*\s+екіпажу/gi, " ")
    .replace(/(?:екіпаж|на борту(?:\s+знаходилось)?)\s*[-–—:]?\s*\d+\s*(?:осіб|особи|член[а-яіїєґ']*)/gi, " ")
    .replace(/(\d+\s*(?:осіб|особи|людин[аи]?))\s*\([^)]*\)/gi, "$1")
    .replace(/(загибл[а-яіїєґ']*|загину[а-яіїєґ']*|поранен[а-яіїєґ']*|постраждал[а-яіїєґ']*|безвіст[іи]|госпіталізован[а-яіїєґ']*)(?=\s+\d)/gi, "$1; ");

  const wordNums = [
    ["один|одного|одному", "1"], ["два|двоє|двох", "2"], ["три|троє|трьох", "3"],
    ["чотири|чотирьох", "4"], ["п['’]?ять|п['’]?ятьох", "5"], ["шість|шістьох|шістьом", "6"],
    ["сім|сімох", "7"], ["вісім|вісьмох", "8"], ["дев['’]?ять|дев['’]?ятьох", "9"], ["десять|десятьох", "10"],
  ];
  for (const [pat, num] of wordNums) {
    txt = txt.replace(new RegExp(`(^|[\\s(,;:])(?:${pat})(?=[\\s),.;:]|$)`, "gi"), `$1${num}`);
  }

  const noKilled = /(?:загибл[а-яіїєґ']*|жертв)\s*(?:немає|нема|відсутн[а-яіїєґ']*)|без\s+(?:жертв|загиблих)/i.test(txt);
  const noInjured = /(?:постраждал[а-яіїєґ']*|поранен[а-яіїєґ']*)\s*(?:немає|нема|відсутн[а-яіїєґ']*)|без\s+постраждалих/i.test(txt);
  let killed = 0, injured = 0, missing = 0;

  if (!noKilled) {
    const td = txt.match(/загальна\s+кількість\s+загиблих\s*[-–—:]?\s*(\d+)/i);
    if (td) killed = parseInt(td[1], 10);
    else {
      const kRe = /(\d+)\s*(?:-[а-яіїєґ]{0,4})?[^.\n;\d]{0,35}?(?:загибл[а-яіїєґ']*|загину[а-яіїєґ']*)|(?:загибл[а-яіїєґ']*|загину[а-яіїєґ']*|тіл[ао]?\s*(?:всіх\s*)?)\s*[-–—:]?\s*(\d+)/gi;
      for (const m of txt.matchAll(kRe)) { const n = parseInt(m[1]||m[2]||"0",10); if (n>0&&n<100) killed += n; }
      if (!killed && (txt.includes("загинув") || txt.includes("загинуло") || txt.includes("загиблі") || txt.includes("помер від ран"))) killed = 1;
    }
  }
  if (!noInjured) {
    const ti = txt.match(/(?:загальна\s+)?кількість\s+постраждалих(?:\s+на\s+борту)?\s*(?:становить|[-–—:])?\s*(\d+)/i);
    if (ti) injured = parseInt(ti[1], 10);
    else {
      const iRe = /(\d+)\s*(?:-[а-яіїєґ]{0,4})?[^.\n;\d]{0,35}?(?:поранен[а-яіїєґ']*|постражд[а-яіїєґ']*|травмов[а-яіїєґ']*|контуз[а-яіїєґ']*|госпіталіз[а-яіїєґ']*|у тяжкому стані|надано допомогу)|(?:поранено|поранення отримал[а-яіїєґ']*|постраждал[ои]|травмовано|госпіталізовано)\s*[-–—:]?\s*(\d+)/gi;
      for (const m of txt.matchAll(iRe)) { const n = parseInt(m[1]||m[2]||"0",10); if (n>0&&n<100) injured += n; }
      if (!injured && (txt.includes("поранен") || txt.includes("контуз") || txt.includes("травмов"))) injured = 1;
    }
  }
  const mm = txt.match(/(\d+)\s*(?:-[а-яіїєґ]{0,4})?[^.\n;\d]{0,20}?зникл[а-яіїєґ']*\s*безвіст/i);
  if (mm) missing = parseInt(mm[1], 10); else if (txt.includes("зникл") && txt.includes("безвіст")) missing = 1;
  return { killed, injured, missing, noCrew };
}

function detectCurrentStatus(statusRaw, measuresRaw, damageRaw, statusFill) {
  let txt = (String(statusRaw || "") + " " + String(measuresRaw || "") + " " + String(damageRaw || "")).toLowerCase();
  // Прибираємо заперечні фрази про затоплення, щоб «загроза затоплення відсутня» не давала статус «Затонуло»
  txt = txt
    .replace(/загроза\s+затоплення[^.\n;]{0,30}відсутн[а-яіїєґ']*/gi, " ")
    .replace(/(?:з\s+метою|для)\s+(?:уникнення|недопущення)\s+(?:повно\w*\s+|загрози\s+)?затоплення/gi, " ");

  if (txt.includes("затонул") || txt.includes("у затопленому") || txt.includes("в затонулому") || txt.includes("затоплення") || txt.includes("лягло на ґрунт") || txt.includes("ліг на грунт") || txt.includes("лягло на правий борт") || txt.includes("притопленому") || txt.includes("перекинулося") || txt.includes("пп - затонув") || txt.includes("згоріло внаслідок")) return "Затонуло / На ґрунті";
  if (txt.includes("захоплене") || txt.includes("зникла з радару") || txt.includes("виведені") || txt.includes("місцезнаходження судна, на теперішній час невідоме") || txt.includes("інформація про стан та місце перебування судна - відсутня") || txt.includes("повністю виведено з ладу")) return "Захоплено / Невідомо";
  if ((txt.includes("не в морехідному") || txt.includes("аварійному стані") || txt.includes("виведено з експлуатації") || txt.includes("знищено")) && !txt.includes("вийшло з порту") && !txt.includes("вийшов з порту")) return "Аварійний стан / Без ходу";
  if (txt.includes("вийшло з порту") || txt.includes("вийшов з порту") || txt.includes("вийшло в рейс") || txt.includes("продовжило рух") || txt.includes("продовжив рух") || txt.includes("прибуло в") || txt.includes("в експлуатації") || txt.includes("відремонтовано") || txt.includes("покинув") || txt.includes("вийшло з коридору") || txt.includes("залишило порт")) return "Вийшло з порту / В експлуатації";
  return statusFill === "#D0CECE" ? "Затонуло / На ґрунті" : "На плаву (в порту / відстій)";
}

function detectConsequences(d, m, s) {
  const txt = (String(d||"")+" "+String(m||"")+" "+String(s||"")).toLowerCase();
  const fire = (txt.includes("пожеж")||txt.includes("загоран")||txt.includes("займання")||txt.includes("згоріло")) && !txt.includes("пожежа відсутня") && !txt.includes("загоряння немає") && !txt.includes("займання відсутнє") && !txt.includes("пожежі немає") && !txt.includes("без загоряння");
  const flooding = (txt.includes("водотіч")||txt.includes("водотеч")||txt.includes("надходження води")||txt.includes("надходження забортної")||txt.includes("підтопленому")||txt.includes("підтоплення")) && !txt.includes("водотічність відсутня") && !txt.includes("водотечі не спостерігається");
  const pollution = (txt.includes("витік нафт")||txt.includes("виток мазут")||txt.includes("розлив")||txt.includes("забруднення")) && !txt.includes("забруднення навколишнього середовища не") && !txt.includes("забруднення немає") && !txt.includes("розливу пмм не") && !txt.includes("витоку паливно-мастильних матеріалів не");
  return { fire, flooding, pollution };
}

function classifyFleetCategory(vRaw, cRaw, sRaw, fromColor) {
  const v = String(vRaw||"").toLowerCase(), c = String(cRaw||"").toLowerCase();
  if (v.includes("пошуково-рятувальн") || v.includes("катамаран") || v.includes("водолазн") || v.includes("риболовец")) return "Інші";
  if (fromColor && !(fromColor === "ТФ" && (v.includes("буксир") || v.includes("баржа") || v.includes("плавкран")))) return fromColor;
  if (v.includes("прп-")||v.includes("плавпричал")||v.includes("гтс")||v.includes("ліхтер")||v.includes("проставка")||c.includes("буфер")||c.includes("проставк")) return "ГТС / Буфер";
  if (v.includes("буксир")||v.includes("м/б")||v.includes("лоцманськ")||v.includes("лк ")||v.includes("земснаряд")||v.includes("плавкран")||v.includes("спк-")||v.includes("плк ")||v.includes("водоналив")||v.includes("промірочн")||v.includes("пс-361")||v.includes("буран")||v.includes("еколог")||v.includes("криголам")||v.includes("гідрографіч")) return "ДФ";
  if (v.includes("паром")||v.includes("шаланда")||v.includes("бот ")||v.includes("баржа")) return c.includes("баласт") && v.includes("баржа") ? "ГТС / Буфер" : "Інші";
  return "ТФ";
}

function detectCargoGroup(cargoRaw) {
  const c = String(cargoRaw || "").toLowerCase();
  if (!c.trim()) return "Не вказано";
  if (c.includes("пшениц")||c.includes("кукурудз")||c.includes("ячмін")||c.includes("ячмен")||c.includes("ріпак")||c.includes("соя")||c.includes("соє")||c.includes("шрот")||c.includes("висівк")||c.includes("зернов")) return "Зернові / Агро";
  if (c.includes("олії")||c.includes("олія")||c.includes("соняшник")) return "Олія рослинна";
  if (c.includes("зрк")||c.includes("зрс")||c.includes("метал")||c.includes("глин")||c.includes("руда")||c.includes("руди")||c.includes("аглоруд")||c.includes("газобетон")) return "ЗРК / Метал / Сировина";
  if (c.includes("контейнер")||c.includes("тір")||c.includes("причеп")) return "Контейнери / Ro-Ro";
  if (c.includes("палив")||c.includes("дизель")||c.includes("бензин")||c.includes("мазут")||c.includes("газ")||c.includes("нафтопродукт")||c.includes("хлоркал")||c.includes("карбамід")||c.includes("добрив")||c.includes("сіль")||c.includes("солі")||c.includes("цук")) return "Паливо / Хімія / Добрива";
  if (c.includes("баласт")||c.includes("без вантажу")||c.includes("відст")||c.includes("арешт")||c.includes("буфер")||c.includes("простав")||c.includes("виведен")||c.includes("портового флоту")) return "Баласт / Відстій";
  return "Інше";
}

function detectNavMode(loc, dmg, cargo) {
  const txt = `${loc || ""} ${dmg || ""} ${cargo || ""}`.toLowerCase();
  if (txt.includes("коридор") || txt.includes("слідуванн") || txt.includes("під час руху") || txt.includes("під час виходу") || txt.includes("під час заходу") || txt.includes("при слідуванні") || txt.includes("траверз") || txt.includes("каналом") || txt.includes("днопоглиб")) return "У русі (коридор / канал)";
  if (txt.includes("відсто") || txt.includes("арешт") || txt.includes("з початку військової") || txt.includes("буфер") || txt.includes("проставк")) return "У відстої / Під арештом";
  if (txt.includes("якірн") || txt.includes("я/с") || txt.includes("рейд") || txt.includes("районі очікування") || txt.includes("району очікування") || txt.includes("в(м)ез")) return "На рейді / Якірній стоянці";
  return "Біля причалу (в порту)";
}

function detectImoSeverity(status, casualties, consequences) {
  if (status === "Затонуло / На ґрунті" || status === "Захоплено / Невідомо" || casualties.killed > 0 || casualties.missing > 0) return "Very Serious (Критичний)";
  if (status === "Аварійний стан / Без ходу" || casualties.injured > 0 || consequences.fire || consequences.flooding || consequences.pollution) return "Serious (Серйозний)";
  return "Less Serious (Незначний)";
}

function normalizeVesselKey(rec) {
  if (rec.imo) return "IMO:" + rec.imo;
  if (rec.mmsi) return "MMSI:" + rec.mmsi;
  return "NAME:" + (rec.vesselName || "").toUpperCase().replace(/[«»"'`]/g,"").replace(/SAMRODDHI/g,"SAMRIDDHI").replace(/CHASCAIS/g,"CASCAIS").replace(/MIAMY/g,"MIAMI").replace(/NATHAN/g,"NATAN").replace(/ИЛЬЯ МУРОМЕЦ/g,"ІЛЛЯ МУРОМЕЦЬ").replace(/ИНГУЛЬСКИЙ/g,"ІНГУЛЬСЬКИЙ").replace(/ВОЛГОНЕФТЬ-25/g,"VOLGONEFT 25").replace(/\s+/g," ").trim();
}

function enrichIncident(raw) {
  const ids = parseVesselIdentifiers(raw.vesselRaw);
  const loc = normalizePortAndRegion(raw.locationRaw, raw.damageRaw, raw.cargoRaw);
  const weapon = detectAttackType(raw.damageRaw, raw.isKakhovka);
  const casualties = parseCasualties(raw.casualtiesRaw, raw.damageRaw);
  const status = detectCurrentStatus(raw.statusRaw, raw.measuresRaw, raw.damageRaw, raw.statusFill);
  const consequences = detectConsequences(raw.damageRaw, raw.measuresRaw, raw.statusRaw);
  const category = classifyFleetCategory(raw.vesselRaw, raw.cargoRaw, raw.statusRaw, raw.categoryFromColor);
  const cargoGroup = detectCargoGroup(raw.cargoRaw);
  const navMode = detectNavMode(raw.locationRaw, raw.damageRaw, raw.cargoRaw);
  const imoSeverity = detectImoSeverity(status, casualties, consequences);
  const exact = parseUkrDate(raw.damageRaw, raw.year);
  const rec = { ...raw, vesselName: ids.name, imo: ids.imo, mmsi: ids.mmsi, flag: ids.flag, port: loc.port, region: loc.region, weapon, casualties, status, consequences, category, cargoGroup, navMode, imoSeverity, isoDate: exact || (raw.year ? `${raw.year}-01-01` : ""), hasExactDate: Boolean(exact) };
  rec.vesselKey = normalizeVesselKey(rec);
  rec.severityScore = Math.min(100, (status === "Затонуло / На ґрунті" ? 60 : 20) + casualties.killed * 15 + casualties.injured * 5 + (consequences.fire ? 10 : 0) + (consequences.flooding ? 10 : 0));
  return rec;
}

function buildUniqueVessels(incidents) {
  const map = new Map();
  for (const inc of incidents) {
    if (!map.has(inc.vesselKey)) map.set(inc.vesselKey, { key: inc.vesselKey, name: inc.vesselName, imo: inc.imo, mmsi: inc.mmsi, flag: inc.flag, category: inc.category, region: inc.region, lastPort: inc.port, lastStatus: inc.status, hitCount: 0, killedTotal: 0, injuredTotal: 0, missingTotal: 0, incidents: [] });
    const v = map.get(inc.vesselKey);
    v.hitCount++; v.killedTotal += inc.casualties.killed; v.injuredTotal += inc.casualties.injured; v.missingTotal += inc.casualties.missing;
    if (inc.imo && !v.imo) v.imo = inc.imo;
    if (inc.flag !== "Не вказано") v.flag = inc.flag;
    v.lastPort = inc.port; v.lastStatus = inc.status; v.region = inc.region; v.incidents.push(inc);
  }
  return [...map.values()].sort((a, b) => b.hitCount - a.hitCount || a.name.localeCompare(b.name, "uk"));
}

function runQaAudit(incidents, sheetMeta, sheetSnapshots) {
  const issues = [];
  for (const [sn, m] of Object.entries(sheetMeta || {})) {
    if (m.declaredTotal != null && m.actualRows !== m.declaredTotal) issues.push({ severity: "danger", sheet: sn, title: `Розбіжність підсумку (${sn})`, detail: `Заявлено ${m.declaredTotal}, фактично ${m.actualRows} (різниця ${m.declaredTotal - m.actualRows}).` });
  }
  for (const [sn, rows] of Object.entries(sheetSnapshots || {})) {
    const byY = new Map();
    rows.forEach((r) => { if (!byY.has(r.year)) byY.set(r.year, []); byY.get(r.year).push(r.seq); });
    for (const [yr, seqs] of byY.entries()) {
      const s = [...new Set(seqs)].sort((a, b) => a - b), miss = [];
      for (let i = 1; i <= (s[s.length - 1] || 0); i++) if (!s.includes(i)) miss.push(i);
      if (miss.length) issues.push({ severity: "danger", sheet: sn, title: `Пропущені номери у ${yr} р. (${sn})`, detail: `Відсутні № з/п: ${miss.join(", ")}.` });
    }
    if (sn.includes("Дунай")) rows.forEach((r) => {
      const loc = normalizePortAndRegion(r.locationRaw, r.damageRaw, r.cargoRaw);
      if (loc.region !== "Дунай") issues.push({ severity: "warning", sheet: sn, title: `Недунайська локація у «${sn}» (№ ${r.seq})`, detail: `«${parseVesselIdentifiers(r.vesselRaw).name}» — ${loc.port} (${loc.region}).` });
    });
  }
  incidents.forEach((inc) => {
    if (/\d{2}\.\d{2}\.(?:2202\d|02\d|202(?=\D|$))/.test(inc.damageRaw || "")) issues.push({ severity: "warning", sheet: inc.sheet || "Загальна", title: `Одруківка дати (№ ${inc.seq}, ${inc.year} р.)`, detail: `«${inc.vesselName}»: нормалізовано як ${fmtDate(inc.isoDate)}.` });
  });
  return issues;
}

function statusBadgeHtml(s) {
  const m = { "Затонуло / На ґрунті":"bg-danger text-white","Аварійний стан / Без ходу":"bg-warning text-dark","Захоплено / Невідомо":"bg-dark text-white","На плаву (в порту / відстій)":"bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25","Вийшло з порту / В експлуатації":"bg-success bg-opacity-10 text-success border border-success border-opacity-25" };
  return `<span class="badge badge-soft ${m[s]||"bg-secondary text-white"}">${esc(s)}</span>`;
}
function categoryBadgeHtml(c) {
  const m = { "ТФ":"background:#E2F0D9;color:#14532d;","ДФ":"background:#FFF2CC;color:#78350f;","Інші":"background:#FBE5D6;color:#9a3412;","ГТС / Буфер":"background:#E2E8F0;color:#334155;","Поза АМПУ":"background:#DBEAFE;color:#1e3a8a;" };
  return `<span class="badge badge-soft" style="${m[c]||"background:#f1f5f9;"}">${esc(c)}</span>`;
}
function rowClassForStatus(s) {
  return s === "Затонуло / На ґрунті" ? "row-bad" : s === "Аварійний стан / Без ходу" ? "row-warn" : s === "Захоплено / Невідомо" ? "row-gray" : s === "Вийшло з порту / В експлуатації" ? "row-ok" : "";
}
