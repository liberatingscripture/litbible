// src/scripts/desk/verse-words.js
//
// A saved passage's words for its row in the Notebook's list
// (notebook-list.js). The record holds only its verses, so the words are the
// LIT's as it reads now, taken from the chapter's file of plain verses
// (public/search/chapters/john-3.json, about 2 KB, which build-verse-index.mjs
// writes and a reference's preview reads), not from the chapter's page: a
// notebook may hold passages from a hundred chapters. A draft has no file, so
// its rows show no words.

import { isChapterAddress } from "../../lib/desk-passage.mjs";
import { passageWords } from "../../lib/desk-notebook-place.mjs";

const BASE = String(import.meta.env.BASE_URL || "/").replace(/\/?$/, "/");

const chapters = new Map(); // "john-3" → a promise of its verses, or null where it has none

/** A chapter's verses, the first at 0, read once a visit; null for a chapter with no file. A read that failed is forgotten, so the next asks again. */
function readChapter(bookKey, chapter) {
  // A record from a newer version may hold any book key, which must never become an address (desk-passage.mjs).
  if (!isChapterAddress(bookKey, chapter)) return Promise.resolve(null);
  const id = `${bookKey}-${chapter}`;
  if (!chapters.has(id)) {
    const read = fetch(`${BASE}search/chapters/${id}.json`).then(async (res) => {
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`${id}.json: ${res.status}`);
      const verses = await res.json();
      return Array.isArray(verses) ? verses : null;
    });
    chapters.set(id, read);
    read.catch(() => chapters.delete(id));
  }
  return chapters.get(id);
}

/**
 * The words of a saved passage's verses, cut for a row (`passageWords`), or ""
 * where they can't be read (a draft, offline): the row's first line stands alone.
 *
 * @param {{ bookKey: string, chapter: number, verse: number, endVerse?: number }} where
 * @returns {Promise<string>}
 */
export async function readPassage({ bookKey, chapter, verse, endVerse }) {
  try {
    return passageWords(await readChapter(bookKey, chapter), verse, endVerse);
  } catch (_) {
    return "";
  }
}
