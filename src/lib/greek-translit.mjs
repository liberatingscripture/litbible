// src/lib/greek-translit.mjs
//
// A Greek word in Latin letters, spelled as the glossary spells it
// (Featherboa's GK-09: the Greek tab's card shows a word's dictionary form
// with its transliteration, "λόγος logos," as the glossary shows "πίστις
// pistis"). The glossary's own words are written by hand in
// scripts/lib/glossary-lemmas.mjs (LEMMA_WORDS), whose conventions this
// follows: no macrons (η and ω are e and o), u for upsilon in every place
// (hupotasso, psuche), th, ph, ch and ps, ng for a gamma before γ, κ, ξ or χ
// (euangelion), h for a rough breathing (hamartia, huios), rh for ῥ and for
// the second of a doubled rho (parrhesia), and a capital kept (Iesous).
// test/greek-translit.test.js holds it to every line of LEMMA_WORDS but the
// four where an entry spells its headword in English (Koine, Gehenna, Hades)
// or quotes a form (diabolon).
//
// Search draws its lemma lines in SBL's style instead (macrons, y for
// upsilon; `transliterate` in greek-search.mjs), an older choice; one style
// across the corpus is an open item (STUDY-DESK.md, FIXLIST).
//
// Pure, with no imports, so the Greek tab can take it without the search.

const SHOWN = {
  α: "a", β: "b", γ: "g", δ: "d", ε: "e", ζ: "z", η: "e", θ: "th", ι: "i",
  κ: "k", λ: "l", μ: "m", ν: "n", ξ: "x", ο: "o", π: "p", ρ: "r", σ: "s",
  ς: "s", τ: "t", υ: "u", φ: "ph", χ: "ch", ψ: "ps", ω: "o",
};

// The combining rough breathing (dasia) a precomposed letter decomposes into.
const ROUGH = String.fromCharCode(0x0314);

/**
 * `greek` in the glossary's Latin letters ("λόγος" → "logos", "Ἰησοῦς" →
 * "Iesous"). Accents, the smooth breathing, the iota subscript, and anything
 * not a Greek letter are dropped; "" for nothing Greek.
 */
export function glossaryTranslit(greek) {
  const letters = [];
  for (const ch of String(greek ?? "").normalize("NFC")) {
    const parts = ch.normalize("NFD");
    const base = parts[0].toLowerCase();
    if (!/[α-ω]/.test(base)) continue;
    letters.push({ base, rough: parts.includes(ROUGH), upper: parts[0] !== base });
  }
  let out = "";
  letters.forEach((l, i) => {
    const next = letters[i + 1]?.base ?? "";
    const prev = letters[i - 1]?.base ?? "";
    if (l.base === "γ" && next && "γκξχ".includes(next)) out += "n";
    else if (l.base === "ρ" && (l.rough || prev === "ρ")) out += "rh";
    else out += SHOWN[l.base];
  });
  // A rough breathing stands on a word's first vowel, or on the second
  // letter of a diphthong it opens (υἱός, αἷμα); rho's is written above.
  if (letters.slice(0, 2).some((l) => l.rough && l.base !== "ρ")) out = `h${out}`;
  return letters[0]?.upper ? out.charAt(0).toUpperCase() + out.slice(1) : out;
}
