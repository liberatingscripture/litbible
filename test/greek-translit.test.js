// test/greek-translit.test.js
//
// A Greek word in the glossary's Latin letters (src/lib/greek-translit.mjs),
// which the Greek tab's card writes beside a word's dictionary form
// (Featherboa's GK-09). The glossary's own words (LEMMA_WORDS in
// scripts/lib/glossary-lemmas.mjs) are the standard: the rule must spell
// every one of them as the glossary does, but for the four lines where an
// entry spells its headword its own way.

import { test } from "node:test";
import assert from "node:assert/strict";

import { LEMMA_WORDS } from "../scripts/lib/glossary-lemmas.mjs";
import { glossaryTranslit } from "../src/lib/greek-translit.mjs";

// The entries' own spellings the rule doesn't make, with what it makes
// instead: an English headword (Koine, Gehenna, Hades) or a quoted form
// (diabolon, the accusative). A change to either side fails here.
const OWN_SPELLING = {
  "κοινός": ["koine", "koinos"],
  "διάβολος": ["diabolon", "diabolos"],
  "γέεννα": ["Gehenna", "geenna"],
  "ᾅδης": ["Hades", "hades"],
};

test("spells every glossary word as the glossary does", () => {
  let checked = 0;
  for (const [id, words] of Object.entries(LEMMA_WORDS)) {
    for (const [lemma, [, spelled]] of Object.entries(words)) {
      const own = OWN_SPELLING[lemma];
      if (own) {
        assert.equal(spelled, own[0], `${id}: ${lemma} as the entry spells it`);
        assert.equal(glossaryTranslit(lemma), own[1], `${id}: ${lemma} by the rule`);
      } else {
        assert.equal(glossaryTranslit(lemma), spelled, `${id}: ${lemma}`);
      }
      checked += 1;
    }
  }
  assert.ok(checked > 100, `only ${checked} glossary words`);
});

test("spells the glossary's conventions", () => {
  const cases = {
    "λόγος": "logos",
    "πίστις": "pistis",
    // ng for a gamma before γ, κ, ξ or χ
    "εὐαγγέλιον": "euangelion",
    "ἐγγύς": "engus",
    "ἀνάγκη": "ananke",
    // u for upsilon in every place, no macrons for η or ω
    "ψυχή": "psuche",
    "ὑποτάσσω": "hupotasso",
    // a rough breathing is an h, on the first vowel or a diphthong's second
    "ἁμαρτία": "hamartia",
    "υἱός": "huios",
    "αἷμα": "haima",
    // rh for ῥ and for the second of a doubled rho
    "ῥῆμα": "rhema",
    "παρρησία": "parrhesia",
    // a capital kept, with its h
    "Ἰησοῦς": "Iesous",
    "Ἡρῴδης": "Herodes",
    "Ῥώμη": "Rhome",
    // a diaeresis and an iota subscript dropped
    "Ἠσαΐας": "Esaias",
    "ᾠδή": "ode",
  };
  for (const [greek, latin] of Object.entries(cases)) {
    assert.equal(glossaryTranslit(greek), latin, greek);
  }
});

test("drops what isn't a Greek letter", () => {
  assert.equal(glossaryTranslit("λόγος,"), "logos");
  assert.equal(glossaryTranslit("⸀λόγος"), "logos");
  assert.equal(glossaryTranslit("λόγος".normalize("NFD")), "logos");
  assert.equal(glossaryTranslit(""), "");
  assert.equal(glossaryTranslit("word"), "");
  assert.equal(glossaryTranslit(null), "");
  assert.equal(glossaryTranslit(undefined), "");
});
