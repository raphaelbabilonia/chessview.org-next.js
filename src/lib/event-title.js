const entities = { amp: "&", quot: '"', apos: "'", "#39": "'", "#039": "'", nbsp: " ", lt: "<", gt: ">" };

// Titles arrive as organizers typed them: HTML entities the source escaped, and rows of block characters used as
// decoration (a chessboard border). The words stay exactly as written.
export const cleanEventTitle = (title) => {
  const text = String(title || "")
    .replace(/&(amp|quot|apos|#0?39|nbsp|lt|gt);/gi, (match, name) => entities[name.toLowerCase()] ?? match)
    .replace(/[\u2580-\u259f\u25a0\u25a1]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text || String(title || "");
};

// "Vesus API" is how a feed is called inside; a reader knows the site as Vesus.
export const displaySourceName = (name) => String(name || "").replace(/\s+API$/i, "").trim();

// An event can keep its original source when another calendar adds facts.
// Use only the exact public event reference. Never show a supplied link label as an extra credit.
const patternChess = "PatternChess Events";
const hasPatternChessCredit = (link) =>
  link?.label === patternChess &&
  (link.type == null || link.type === "external" || link.type === "source") &&
  typeof link.url === "string" &&
  /^https:\/\/events\.patternchess\.com\/events\/[1-9]\d{0,14}$/.test(link.url);

export const eventSourceCredit = (event) => {
  const name = displaySourceName(event?.source?.name);
  if (!Array.isArray(event?.externalLinks) || !event.externalLinks.some(hasPatternChessCredit)) return name;
  if (!name || name.toLowerCase() === patternChess.toLowerCase()) return patternChess;
  return `${name} · ${patternChess}`;
};

export const withCleanTitle = (event) =>
  event && typeof event === "object" && event.title ? { ...event, title: cleanEventTitle(event.title) } : event;
