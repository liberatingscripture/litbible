// src/lib/footnote-head.mjs
//
// What heads a footnote (BDR, 2026-12-01, E234, as both apps head one): the
// letter in its box, the word the letter hangs on, and the verse that holds
// it. In the browser the Read page's card finds the word in the page
// (`wordBefore`, src/scripts/margin-footnote.js); a footnote drawn at build
// time from a chapter's HTML (Home's "Conversation" note, src/pages/index.astro)
// finds it here, by the same rule. test/footnote-head.test.js reads every
// footnote of every chapter both ways and holds them to the same word.
//
// The rule: the last word of the text before the letter, leaving out what
// sits in a superscript (verse numbers and other letters). A word may hold an
// apostrophe or a hyphen between its letters; punctuation after it is not
// part of it ("Conversation," gives "Conversation").

/** The last word in a run of text, and whatever follows it that is no letter or digit. */
export const WORD_AT_END = /([\p{L}\p{M}\p{N}]+(?:['’-][\p{L}\p{M}\p{N}]+)*)[^\p{L}\p{M}\p{N}]*$/u;

/** The named entities a chapter's text holds, as the browser reads them. */
const NAMED = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", mdash: "—", ndash: "–" };

/** An entity as the character it stands for (an unknown name as a space). */
function decode(text) {
  return text.replace(/&(?:#(\d+)|#x([\da-f]+)|([a-z]+));/gi, (_, dec, hex, name) =>
    dec ? String.fromCodePoint(Number(dec)) : hex ? String.fromCodePoint(parseInt(hex, 16)) : (NAMED[name.toLowerCase()] ?? " "),
  );
}

/**
 * The word a footnote's letter hangs on, and the verse holding the letter,
 * read from a chapter's HTML (prepared or as stored: a verse is found by its
 * `data-verse` span or its number's `id="v16"`).
 *
 * @param {string} html  the chapter's text, or a paragraph of it
 * @param {string} refId the letter's id (`fnref-a`)
 * @returns {{ word: string | null, verse: number | null }}
 */
export function footnoteHead(html, refId) {
  const at = typeof html === "string" ? html.indexOf(`id="${refId}"`) : -1;
  if (at < 0) return { word: null, verse: null };
  // The text ends where the letter's superscript opens, or, for a letter
  // that is in none, where the element carrying its id opens.
  const sup = html.lastIndexOf("<sup", at);
  const before = html.slice(0, sup > html.lastIndexOf("</sup>", at) ? sup : html.lastIndexOf("<", at));
  const verse = Number([...before.matchAll(/(?:data-verse="|\bid="v)(\d+)"/g)].at(-1)?.[1]) || null;
  // Each run of text between two tags, as the page's text nodes are, read
  // from the last back, as `wordBefore` walks them: the first holding a word
  // gives it. What a superscript holds is no run.
  const runs = before.replace(/<sup\b[^>]*>[\s\S]*?<\/sup>/g, "<>").split(/<[^>]*>/);
  for (let i = runs.length - 1; i >= 0; i--) {
    const m = WORD_AT_END.exec(decode(runs[i]));
    if (m) return { word: m[1], verse };
  }
  return { word: null, verse };
}
