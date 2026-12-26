// Event sources name countries in English. The name a reader sees comes from the browser's and Node's own
// region names, so every country is translated, not only the few once listed by hand.
const plain = (value) =>
  String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

// Names the sources use that differ from the standard English region name.
const aliases = {
  america: "US",
  "bosnia and herzegovina": "BA",
  "cape verde": "CV",
  "czech republic": "CZ",
  "faroer islands": "FO",
  "hong kong": "HK",
  "hong kong china": "HK",
  "ivory coast": "CI",
  macau: "MO",
  macedonia: "MK",
  myanmar: "MM",
  palestine: "PS",
  turkey: "TR",
  uk: "GB",
  "united states of america": "US",
  usa: "US",
};

// Chess federations that are not ISO regions, or go by another name in chess.
const chessNames = {
  "chinese taipei": { es: "China Taipéi", it: "Taipei Cinese" },
  england: { es: "Inglaterra", it: "Inghilterra" },
  global: { es: "Global", it: "Globale" },
  "northern ireland": { es: "Irlanda del Norte", it: "Irlanda del Nord" },
  scotland: { es: "Escocia", it: "Scozia" },
  wales: { es: "Gales", it: "Galles" },
};

let codesByName;
const regionCode = (name) => {
  if (!codesByName) {
    codesByName = new Map();
    const english = new Intl.DisplayNames(["en"], { type: "region", fallback: "none" });
    const letters = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
    for (const first of letters) {
      for (const second of letters) {
        const code = `${first}${second}`;
        const label = plain(english.of(code));
        // The first code wins: retired codes such as DD or SU repeat a current country's name.
        if (label && !codesByName.has(label) && new Intl.Locale(`und-${code}`).region === code) codesByName.set(label, code);
      }
    }
    for (const [alias, code] of Object.entries(aliases)) codesByName.set(alias, code);
  }
  return codesByName.get(name);
};

const displayNames = {};
export const formatCountryName = (country, locale = "en") => {
  if (!country || locale === "en" || typeof country !== "string") return country;
  const name = plain(country);
  if (chessNames[name]) return chessNames[name][locale] || country;
  const code = regionCode(name);
  if (!code) return country;
  displayNames[locale] ||= new Intl.DisplayNames([locale], { type: "region", fallback: "none" });
  return displayNames[locale].of(code) || country;
};

const enArticle = /^(?:United |Netherlands$|Philippines$|Czech Republic$|Isle of |Dominican Republic$|.* Islands$|Bahamas$|Maldives$)/;
const itPlaces = {
  Barbados: "a Barbados",
  Cipro: "a Cipro",
  Cuba: "a Cuba",
  Filippine: "nelle Filippine",
  Galles: "in Galles",
  "Emirati Arabi Uniti": "negli Emirati Arabi Uniti",
  "Isole Cayman": "alle Isole Cayman",
  "Isole Fær Øer": "alle Isole Fær Øer",
  Jersey: "a Jersey",
  Malta: "a Malta",
  Monaco: "a Monaco",
  "Paesi Bassi": "nei Paesi Bassi",
  "Portorico": "a Portorico",
  "Regno Unito": "nel Regno Unito",
  "San Marino": "a San Marino",
  Singapore: "a Singapore",
  "Stati Uniti": "negli Stati Uniti",
  "Sri Lanka": "in Sri Lanka",
};

// "in Italy", "in the Netherlands", "nei Paesi Bassi", "en Países Bajos".
export const inCountry = (country, locale = "en") => {
  const name = formatCountryName(country, locale);
  if (locale === "it") return itPlaces[name] || `in ${name}`;
  if (locale === "es") return `en ${name}`;
  return enArticle.test(name) ? `in the ${name}` : `in ${name}`;
};
