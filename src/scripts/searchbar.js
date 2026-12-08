// src/scripts/searchbar.js
//
// SearchBar tray behavior (dropdown results, ghost topic autocomplete,
// reference jumps, filters). Extracted from SearchBar.astro so the script is
// bundled + cached once instead of shipping inline in every page's HTML.
// Shared parsing/query logic lives in search-core.js; only tray rendering
// and event wiring live here.

import {
  bookKeyToLabel,
  parseReference,
  parseBookOnly,
  parseReferenceJump,
  makeStudyJumpHref,
  formatReferenceLabel,
  makeStudyReferenceHref,
  makeStudyBookHref,
  normalizePhrase,
  buildPfQuery,
  escapeHtml,
  fuzzyTopicSuggestions,
  parseScripturePath,
  scriptureResultTitle,
  glossaryTermFromResult,
  glossaryTermsFromDom,
  enrichSearchResult,
  topicsIndexSubjectItem,
  bucketSearchResults,
  pickAnchorHref,
  loadVerseIndex,
  VERSES_FAILED,
  searchVerses,
  rankVerseHits,
  verseHitLabel,
  highlightVerseHit,
  verseHitHref,
  loadTopicsIndex,
  topicMatches,
  loadPagefind,
  loadDeskSearch,
  deskEnabled,
  greekListsNotes,
  greekSearchEnabled,
  isGreekQuery,
  addGreekMode,
  greekOfferFor,
  greekOfferLine,
  pickedMode,
  setPickedMode,
  notePickedMode,
  showModeFor,
  loadGreekSearch,
  MODE_LABELS,
} from "./search-core.js";
import { hasGreek } from "../lib/greek-detect.mjs";
import { icon } from "../lib/icons.mjs";
import { languageSwitch } from "../lib/search-language.mjs";
import { trayRoom, windowRoom } from "./window-room.js";
import {
  referenceRowsHtml,
  studyHrefFor,
  verseRowHtml,
  titleRowHtml,
  chaptersLineHtml,
  glossaryLineHtml,
  glossaryLineEntries,
  seeAllHref,
} from "../lib/search-rows.mjs";

// The Greek search itself, loaded by the first Greek query (LG-6), so a reader
// who never makes one downloads none of it. Whatever draws a Greek result runs
// after that search, so `gk` is set by then.
let gk = null;
const withGreek = async () => (gk ||= await loadGreekSearch());

// The Greek commands window is loaded only when the Greek is searched at all
// (and then only when a button asks for it), so a reader without the Study
// Desk downloads none of it.
let commandsModule = null;
const withCommands = () => (commandsModule ||= import("./greek-commands.js"));

const base = String(import.meta.env.BASE_URL || "/").replace(/\/?$/, "/");

// Initialize ALL searchbars on the page (guarded with data-enhanced).
//
// Deferred to idle so the main thread is free for early user interactions
// (improves INP).
const _initSearchbars = async () => {
  const roots = Array.from(document.querySelectorAll("[data-searchbar]"));
  for (const root of roots) {
    if (!root) continue;

    // Prevent double-init if Astro renders twice / view transitions
    if (root.dataset.enhanced === "true") continue;
    root.dataset.enhanced = "true";

    const form = root.querySelector("[data-searchbar-form]");
    const input = root.querySelector(".searchbar__input");
    const status = root.querySelector(".searchbar__status");
    const groupsEl = root.querySelector("[data-groups]");
    // The filters (book, type and their tips) are the tray's even where a page
    // has moved them. SearchBar is on a page
    // once (its ids are fixed), so the book menu's id finds them.
    const filters =
      root.querySelector(".searchbar__filters") ??
      document.getElementById("searchbar-book")?.closest(".searchbar__filters");
    const owns = (node) => root.contains(node) || Boolean(filters?.contains(node));
    const bookSelect =
      root.querySelector(".searchbar__book") ?? filters?.querySelector(".searchbar__book");
    const modeSelect =
      root.querySelector(".searchbar__mode") ?? filters?.querySelector(".searchbar__mode");
    const closeBtn = root.querySelector(".searchbar__close");
    const fullLink = root.querySelector(".searchbar__full");
    // The page's own address for "See all results" is written into the link as
    // a search is made, so the base is read once.
    const fullBase = fullLink?.getAttribute("href") || "/search";
    const buildBtn = root.querySelector("[data-build-search]");
    const languageEl = root.querySelector("[data-search-language]");
    const modeFilter = modeSelect?.closest("[data-mode-filter]");
    const commandsLink = root.querySelector("[data-search-commands]");
    const jumpRow = root.querySelector("[data-jump]");
    const activeFiltersEl = root.querySelector("[data-active-filters]");

    // Ghost autocomplete elements
    const ghost = root.querySelector("[data-ghost]");
    const ghostTyped = root.querySelector("[data-ghost-typed]");
    const ghostRest = root.querySelector("[data-ghost-rest]");

    if (
      !form ||
      !input ||
      !status ||
      !groupsEl ||
      !bookSelect ||
      !modeSelect ||
      !closeBtn ||
      !jumpRow
    )
      continue;

    const MIN_QUERY_LEN = 3; // 3-4 char queries are exact-only
    // Greek words can be one or two letters (ὁ, ἐν), so a Greek query needs
    // no minimum, wherever the Greek is searched at all.
    const longEnough = (text) =>
      text.length >= MIN_QUERY_LEN || (greekSearchEnabled() && hasGreek(text));

    // The Study Desk's part (the reader's notebook, and commands), present
    // only with Study on. It is loaded only through loadDeskSearch(), so
    // `desk` stays null, and the tray behaves as it always did, for everyone
    // else. /search draws its own results, and this tray is hidden there.
    // It loads when focus first enters the box, not with the page (Audit 3,
    // LG3-2: a reader with nothing kept downloads only the desk's first
    // stage). A query typed before it arrives is searched again with it.
    let desk = null;
    if (!root.closest(".scripture-layout--search")) {
      const want = () => {
        root.removeEventListener("focusin", want);
        loadDeskSearch()?.then((m) => {
          desk = m;
          if (m && input.value.trim()) input.dispatchEvent(new Event("input"));
        });
      };
      root.addEventListener("focusin", want);
    }
    const isCmd = (text) => Boolean(desk && desk.isDeskCommandQuery(text));

    // "Notebook results" (E11): whether a Greek search lists the reader's
    // matching notes above the Greek (BA40). One checkbox beside English |
    // Greek in the controls' row (E283), shown for every Greek search under
    // "All types" or the Greek chosen, whether or not the Greek found
    // anything, so a reader whose notes fill the tray can always turn them
    // off. It outlives each search's groups, so it keeps focus when a change
    // searches again with the same query.
    const notesLine = root.querySelector("[data-greek-line]");
    let notesBox = null;
    function syncNotesLine(show) {
      if (!notesLine) return;
      if (show && desk && !notesBox) {
        const sw = desk.greekNotesSwitch();
        notesBox = sw.querySelector("input");
        notesLine.append(sw);
        notesBox.addEventListener("change", () => {
          desk.setGreekNotes(notesBox.checked);
          runSearch(input.value.trim());
        });
      }
      notesLine.hidden = !(show && desk);
      if (notesBox && !notesLine.hidden) notesBox.checked = desk.greekNotesOn();
    }

    // The offer (BVJ, 2026-11-04): a single Latin word that is also a Greek one
    // ("pistis") searches as English; one line under the status says so and
    // offers the Greek search. It lists no Greek itself.
    const offerLine = root.querySelector("[data-greek-offer]");
    let offerSeq = 0;
    async function syncOffer(q, mySeq = ++offerSeq) {
      if (!offerLine) return;
      offerLine.hidden = true;
      if (!greekSearchEnabled()) return;
      const offer = await greekOfferFor(base, q, activeMode);
      if (mySeq !== offerSeq || !offer) return;
      offerLine.replaceChildren(
        greekOfferLine(offer, () => {
          modeSelect.value = "greek";
          modeSelect.dispatchEvent(new Event("change", { bubbles: true }));
        }),
      );
      offerLine.hidden = false;
    }

    let pagefind = null;

    // The lemma the reader chose from the Greek group's list, kept only while
    // the box still holds the Greek it was narrowed to (so an accent-only
    // homograph can't come back ambiguous). { id, text } or null.
    let pinnedGreek = null;

    const initialMode = root.dataset.defaultMode || "all";
    let activeBook = "";
    let activeMode = initialMode;

    // Kill stale async renders (prod can be slower than localhost)
    let searchSeq = 0;

    // -----------------------------
    // One-option topic autocomplete
    // -----------------------------
    let topicsLoaded = false;
    let topicsList = []; // [{ label, norm, count }]
    let topicsUrlMap = new Map(); // norm -> [{ url, ... }]

    async function loadTopicsOnce() {
      if (topicsLoaded) return;
      topicsLoaded = true;

      // force-cache: prefer speed for autocomplete; the /search page
      // fetches the same index with no-store for freshness.
      const data = await loadTopicsIndex(base, { cache: "force-cache" });
      if (data) {
        topicsList = data.topicsList;
        topicsUrlMap = data.topicsUrlMap;
      }
    }

    function clearGhost() {
      if (!ghost || !ghostTyped || !ghostRest) return;
      ghost.hidden = true;
      ghostTyped.textContent = "";
      ghostRest.textContent = "";
    }

    function caretIsAtEnd() {
      try {
        const end = input.value.length;
        return input.selectionStart === end && input.selectionEnd === end;
      } catch {
        return true;
      }
    }

    function bestTopicSuggestion(qRaw) {
      const qNorm = normalizePhrase(qRaw);
      if (!qNorm || qNorm.length < 2) return null; // small guard = fewer distractions

      // prefix-only
      const matches = [];
      for (const t of topicsList) {
        if (!t?.norm) continue;
        if (t.norm.startsWith(qNorm)) matches.push(t);
      }
      if (!matches.length) return null;

      // shortest matching first, then count desc, then alpha
      matches.sort((a, b) => {
        const la = a.norm.length;
        const lb = b.norm.length;
        if (la !== lb) return la - lb;

        const ac = Number(a.count || 0);
        const bc = Number(b.count || 0);
        if (bc !== ac) return bc - ac;

        return String(a.label || "").localeCompare(String(b.label || ""));
      });

      return matches[0] || null;
    }

    function renderGhost(qRaw) {
      if (!ghost || !ghostTyped || !ghostRest) return;

      // Only show ghost when user is editing at the end
      if (document.activeElement === input && !caretIsAtEnd()) {
        clearGhost();
        return;
      }

      const q = String(qRaw || "");
      const picked = bestTopicSuggestion(q);
      const qNorm = normalizePhrase(q);
      if (!picked || picked.norm === qNorm) {
        clearGhost();
        return;
      }

      const fullLabel = String(picked.label || "");
      const typedLen = q.length;

      ghost.hidden = false;
      ghostTyped.textContent = q;

      ghostRest.textContent =
        typedLen < fullLabel.length ? fullLabel.slice(typedLen) : "";
    }

    function acceptGhostIfAny() {
      if (!ghost || ghost.hidden) return false;

      const q = input.value;
      const picked = bestTopicSuggestion(q);
      if (!picked) return false;

      const qNorm = normalizePhrase(q);
      if (!picked.norm.startsWith(qNorm)) return false;

      input.value = String(picked.label || "").trim();
      clearGhost();
      return true;
    }

    function acceptCompletion() {
      const accepted = acceptGhostIfAny();
      if (!accepted) return false;
      input.focus();
      input.dispatchEvent(new Event("input", { bubbles: true }));
      return true;
    }

    // On /search the panel is server-rendered open and should stay open. It
    // is the only page that renders it open, so this also means "on /search".
    const pinnedOpen = root.dataset.open === "true";

    // A box on the page itself (/articles's): its tray stays on the screen and
    // off the header and the line under it (BVJ, 2026-12-02), as tall as its
    // room and scrolling inside itself past that, over the box where there is
    // more room. Which side is settled as it opens. A phone's box in the top
    // row hangs its tray under it, down to the bar at the thumb. The header's
    // box and the place line's have theirs in header.css, and /search's
    // results are the page.
    let stopTray = null;

    /** The room a tray has, in window px: a box on the page's, or a phone's. */
    function trayLimits(inRow) {
      const drawn = (sel) => {
        const r = document.querySelector(sel)?.getBoundingClientRect();
        return r?.height ? r : null;
      };
      const room = windowRoom(document);
      if (inRow) return { top: room.top, bottom: Math.min(room.bottom, drawn("[data-phone-bar]")?.top ?? room.bottom) };
      return { top: Math.max(room.top, drawn(".place-line")?.bottom ?? 0), bottom: room.bottom };
    }

    function holdTray() {
      const inRow = root.closest("[data-phone-find]") !== null;
      if (pinnedOpen || (!inRow && root.closest(".site-header, .place-line"))) return;
      const fit = (side) => {
        const { up, under, over } = trayRoom(root.getBoundingClientRect(), trayLimits(inRow));
        root.dataset.tray = side ?? (up ? "over" : "under");
        const most = root.dataset.tray === "over" ? over : under;
        root.style.setProperty("--tray-room", `${Math.max(120, Math.round(most))}px`);
      };
      fit(inRow ? "under" : undefined);
      const life = new AbortController();
      const again = () => fit(root.dataset.tray);
      window.addEventListener("scroll", again, { passive: true, signal: life.signal });
      window.addEventListener("resize", again, { signal: life.signal });
      stopTray = () => {
        life.abort();
        // A phone's box goes back to the place line, whose tray is its own.
        if (inRow) {
          delete root.dataset.tray;
          root.style.removeProperty("--tray-room");
        }
      };
    }

    function openPanel() {
      const opening = root.dataset.open !== "true";
      root.dataset.open = "true";
      if (opening) holdTray();
    }

    function closePanel() {
      if (pinnedOpen) return;
      root.dataset.open = "false";
      stopTray?.();
      stopTray = null;
      clearGhost();
    }

    async function ensurePagefind() {
      if (pagefind) return pagefind;
      try {
        pagefind = await loadPagefind(base);
        return pagefind;
      } catch {
        status.textContent =
          "Search index not available yet. Run: npm run build";
        return null;
      }
    }

    // jump = null | { kind:"ref", ... } | { kind:"book", bookKey }
    // The reference answers the search first: "Go to John 3:16," and with
    // Study "Study John 3:16" (SE-17, ST-15; the rows are
    // src/lib/search-rows.mjs's).
    function renderJump(jump) {
      if (!jump) {
        jumpRow.hidden = true;
        jumpRow.innerHTML = "";
        return;
      }

      const isBook = jump.kind === "book";
      // A book's introduction has no Study link: Shift+Enter does what Enter does.
      const intro = isBook && jump.intro === true;
      const goHref = isBook ? makeStudyBookHref(jump.bookKey) : makeStudyReferenceHref(jump);
      const label = isBook ? bookKeyToLabel(jump.bookKey) : formatReferenceLabel(jump);
      const desk = deskEnabled();

      jumpRow.hidden = false;
      jumpRow.innerHTML = `
        <div class="search-answers">${referenceRowsHtml(
          { label, goHref, studyHref: studyHrefFor(jump), intro },
          { desk },
        )}</div>
        <div class="searchbar__jump-meta">
          ${desk && !intro ? `<span class="searchbar__jump-keys">Enter: Go to &nbsp;&middot;&nbsp; Shift+Enter: Study</span>` : ""}
          <button type="button" class="kit-btn kit-btn--plain searchbar__jump-search" data-jump-search>
            Search for this instead
          </button>
        </div>
      `;
    }

    // "Search for this instead" lives inside jumpRow (innerHTML),
    // so use event delegation once.
    jumpRow.addEventListener("click", (e) => {
      const btn = e.target?.closest?.("[data-jump-search]");
      if (!btn) return;
      e.preventDefault();
      submitSearch({ forceSearch: true });
    });

    function jumpLinksVisible() {
      return !!(
        jumpRow &&
        jumpRow.hidden === false &&
        jumpRow.querySelector(".search-answer__link")
      );
    }

    function doJump(preferRead = false) {
      const links = Array.from(
        jumpRow.querySelectorAll("a.search-answer__link"),
      );
      if (!links.length) return false;

      const target = preferRead ? links[1] || links[0] : links[0];
      const href = target?.getAttribute("href");
      if (!href) return false;

      window.location.href = href;
      return true;
    }

    // A query that starts with ">" asks for commands alone (D3): they are
    // listed and nothing else is searched.
    function showCommandMode(q) {
      syncNotesLine(false);
      renderJump(null);
      groupsEl.innerHTML = "";
      const commands = desk.commandsFor(q);
      desk.renderTray(groupsEl, { commands, onRun: runDeskCommand });
      status.textContent = commands.length
        ? `${commands.length} command${commands.length === 1 ? "" : "s"}`
        : "No command begins that way.";
    }

    // Run a command that isn't a link, then get out of the way: the box is
    // emptied and the tray closes, and the command puts focus where it needs
    // it (opening the notebook focuses the panel).
    function runDeskCommand(command) {
      desk.runCommand(command.id);
      input.value = "";
      groupsEl.innerHTML = "";
      status.textContent = "";
      renderJump(null);
      closePanel();
    }

    // The tray's rows: the chapters line and the glossary line over the verses,
    // then the introductions and articles that matched (SE-20, SE-21, SE-31).
    // Where the reader picked the type itself (the menu), its matches are
    // listed whole instead of in a line.
    function renderGroups({ glossary, subject, articles, keyword, intros = [], counts = {}, loose = false, q = "", bookKey = "" }) {
      const show = (m) => activeMode === "all" || activeMode === m;
      const titleRows = (items) =>
        `<ol class="search-rows">${items.map(({ title, href }) => titleRowHtml({ title, href })).join("")}</ol>`;
      const group = (title, items) =>
        items.length ? `<div class="searchbar__group"><div class="searchbar__group-title">${title}</div>${titleRows(items)}</div>` : "";
      let out = "";

      // The glossary still answers first (SE-21), as on /search: one line for
      // an entry whose own word is what was typed, never one that only uses
      // the word in its prose. With the Glossary type picked, its matches are
      // listed whole instead, below.
      const named =
        activeMode === "all" ? glossaryLineEntries(q, glossaryTermsFromDom(), base) : [];
      if (named.length) {
        out += `<p class="search-line">${glossaryLineHtml({
          term: named[0].term,
          href: named[0].href,
          count: named.length,
        })}</p>`;
      }
      if (show("subject") && counts.subject) {
        out +=
          activeMode === "subject"
            ? group("Chapters", subject)
            : `<p class="search-line">${chaptersLineHtml({
                first: subject[0].title,
                count: counts.subject,
                query: q,
                loose,
                href: fullSearchHref(q, bookKey, "subject"),
              })}</p>`;
      }
      if (activeMode === "glossary" && counts.glossary) out += group("Glossary", glossary);
      if (show("keyword") && keyword.length) {
        out += `<ol class="search-rows">${keyword.map((v) => verseRowHtml(v)).join("")}</ol>`;
      }
      if (show("intro")) out += group("Introductions", intros);
      if (show("article")) out += group("Articles", articles);
      groupsEl.innerHTML = out;
    }

    // The /search address for a query, keeping the book filter in force.
    function fullSearchHref(q, bookKey, mode) {
      const url = new URL(
        fullBase,
        window.location.origin,
      );
      url.searchParams.set("q", q);
      if (mode) url.searchParams.set("mode", mode);
      if (bookKey) url.searchParams.set("book", bookKey);
      return url.pathname + url.search;
    }

    // The Greek group (Study Desk, STUDY-DESK.md 1h), the only group a
    // Greek search shows. A search that named one lemma lists up to six of
    // its verses; one that reached several lists the lemmas, each narrowing
    // the search. Nothing is drawn when the Greek wasn't searched or found
    // nothing, so a reader without Study never meets it.
    const GREEK_TRAY_LIMIT = 6;

    function openCommands(filter = null) {
      withCommands().then((m) =>
        m.openGreekCommands({ field: input, filter, typeSelect: modeSelect }),
      );
    }

    // English or the Greek (src/lib/search-language.mjs), where the Greek is
    // searched at all: the reader's choice is the type menu's value, and the
    // menu steps aside for the Greek and comes back at the type it was on.
    // "Build a search…" (GK-34) is one quiet link in the field's row, shown
    // only while the Greek is what is searched. On /search the page's script
    // owns both.
    let language = null;
    let englishMode = initialMode === "greek" ? "all" : initialMode;
    if (languageEl && !pinnedOpen && greekSearchEnabled()) {
      languageEl.hidden = false;
      language = languageSwitch(languageEl, {
        // English over a query that can only be Greek clears the field
        // first (E284), and the reader types again there.
        onPick: (id, { clear = false } = {}) => {
          if (clear) {
            input.value = "";
            input.focus();
          }
          setPickedMode(modeSelect, id === "greek" ? "greek" : englishMode);
          modeSelect.dispatchEvent(new Event("change", { bubbles: true }));
        },
        reasonEl: root.querySelector("[data-language-reason]"),
      });
    }
    function syncGreek() {
      if (pinnedOpen) return;
      const greekOnly = greekSearchEnabled() && isGreekQuery(input.value);
      const greek = greekOnly || (greekSearchEnabled() && modeSelect.value === "greek");
      if (buildBtn) buildBtn.hidden = !greek;
      if (modeFilter) modeFilter.hidden = Boolean(language) && greek;
      language?.set({ greek, greekOnly });
    }
    if (buildBtn && !pinnedOpen) buildBtn.addEventListener("click", () => openCommands());

    // "See all results →" opens /search on the same tab, with the query, the
    // type, and the book (SE-32). Nothing to open for an empty box, a command,
    // or on /search itself.
    function syncSeeAll(q, bookKey) {
      if (!fullLink) return;
      const show = !pinnedOpen && Boolean(q) && !isCmd(q);
      fullLink.hidden = !show;
      if (show) fullLink.setAttribute("href", fullSearchHref(q, bookKey, activeMode === "all" ? "" : activeMode));
    }

    // The tray's quiet "Notebook actions" link (E31), for the Study Desk only:
    // it opens the Notebook and page commands in a window of their own
    // (desk/commands-window.js, reached through the gated desk module, never
    // imported here), apart from the Greek's "Search commands." It sits in the
    // footer, under "Go to full search" (the tray is too narrow for both on a
    // line), and it is in no page without data-desk="on".
    if (commandsLink && deskEnabled()) {
      commandsLink.hidden = false;
      commandsLink.addEventListener("click", () => {
        loadDeskSearch()?.then((m) =>
          m?.openCommands({ anchor: input.closest("form") ?? input, opener: commandsLink, onRun: closePanel }),
        );
      });
    }

    // A command search (STUDY-DESK.md, 2a): the query said back in a line,
    // up to six verses with the words that matched, "All N on the search
    // page", and the way to the commands window in the group's foot. An error
    // or an empty result keeps the foot, so the window is always one click
    // away.
    // Between the counts in the status line.
    const STATUS_SEP = " • ";

    // Who the Greek comes from, under every Greek group (BA46): the same
    // names and links as the Greek tab's sources (greek-credits.mjs).
    const greekCredit = () => `<p class="searchbar__credit">${gk.creditHtml(escapeHtml)}</p>`;

    /** A Try again button at the end of the status line: the same search, run afresh. */
    function appendRetry() {
      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "greek-cmd-link";
      retry.textContent = "Try again";
      retry.addEventListener("click", () => runSearch(input.value.trim()));
      status.append(" ", retry);
    }

    /** A Greek file wouldn’t load: say so, with a way to ask again (GK3-9; the loaders forget a failure). */
    function greekFailedStatus(text) {
      status.textContent = text;
      appendRetry();
    }

    function renderGreekCommandsGroup(greek, q, bookKey) {
      const group = document.createElement("div");
      group.className = "searchbar__group";
      group.dataset.greekGroup = "";
      const { error, failed, resolved, hits } = greek;
      let pointTo = null;

      let body = "";
      if (error) {
        const msg = gk.errorMessage(error);
        status.textContent = msg.text;
        pointTo = msg.filter ?? null;
        const at = msg.suggest ? msg.text.lastIndexOf(`${msg.suggest}?`) : -1;
        body =
          at >= 0
            ? `<p class="searchbar__readback">${escapeHtml(msg.text.slice(0, at))}<button type="button" class="greek-cmd-link" data-greek-fix>${escapeHtml(msg.suggest)}</button>${escapeHtml(msg.text.slice(at + msg.suggest.length))}</p>`
            : `<p class="searchbar__readback">${escapeHtml(msg.text)}</p>`;
      } else if (failed) {
        greekFailedStatus("The Greek search couldn’t be loaded.");
        return;
      } else if (!resolved) {
        status.textContent = "";
        return;
      } else {
        const greekSpan = (g) => `<span lang="grc">${escapeHtml(g)}</span>`;
        body = `<p class="searchbar__readback">${gk.describeGreekQuery(resolved, { greek: greekSpan, text: escapeHtml })} · ${escapeHtml(gk.countLine(hits))}</p>`;
        status.textContent = hits.length ? gk.countLine(hits) : "No verses match that search.";
      }

      const shown = hits.slice(0, GREEK_TRAY_LIMIT);
      const rows = shown
        .map(
          (h, i) => `
            <li class="searchbar__result">
              <a class="searchbar__link" href="${escapeHtml(h.href)}" data-greek-hit="${i}">
                <div class="searchbar__title">${escapeHtml(h.label)}<span data-greek-forms></span></div>
              </a>
            </li>`,
        )
        .join("");
      const all = hits.length
        ? `<a class="searchbar__link searchbar__link--more" href="${escapeHtml(fullSearchHref(q, bookKey, isGreekQuery(q) ? "" : "greek"))}">${hits.length > GREEK_TRAY_LIMIT ? `All ${hits.length.toLocaleString("en-US")} on the search page` : "On the search page"}</a>`
        : "<span></span>";

      group.innerHTML = `
        <div class="searchbar__group-title">Greek</div>
        ${body}
        ${rows ? `<ol class="searchbar__results">${rows}</ol>` : ""}
        <div class="searchbar__group-foot">${all}<button type="button" class="kit-btn kit-btn--plain" data-greek-cmds>Build a search…</button></div>
        ${greekCredit()}`;

      group.addEventListener("click", (e) => {
        const link = e.target.closest?.("[data-greek-hit]");
        // A Greek result is a link to Study at the word (greekHref).
        if (link) return;
        if (e.target.closest?.("[data-greek-cmds]")) {
          openCommands(pointTo);
          return;
        }
        if (e.target.closest?.("[data-greek-fix]") && error) {
          const msg = gk.errorMessage(error);
          input.value = gk.replaceWord(input.value, msg.replace, msg.suggest);
          clearGhost();
          runSearch(input.value.trim());
        }
      });
      groupsEl.append(group);

      // The words each verse matched, once its chapter's Greek has arrived.
      shown.forEach((h, i) => {
        const slot = group.querySelectorAll("[data-greek-forms]")[i];
        gk.loadGreekChapter(base, h.book, h.chapter).then((data) => {
          if (!data || !slot?.isConnected) return;
          const line = gk.formsLine(gk.verseGreek(data, h.verse, h.marked, escapeHtml).words);
          if (line) slot.innerHTML = ` · <span lang="grc">${escapeHtml(line)}</span>`;
        });
      });
    }

    function renderGreekGroup(greek, q, bookKey) {
      if (!greek) return;
      const group = document.createElement("div");
      group.className = "searchbar__group";
      group.dataset.greekGroup = "";

      let rows = "";
      let hits = [];
      let lemmas = [];

      if (greek.selected) {
        hits = greek.hits.slice(0, GREEK_TRAY_LIMIT);
        if (!hits.length) return;
        rows = hits
          .map(
            (h, i) => `
              <li class="searchbar__result">
                <a class="searchbar__link" href="${escapeHtml(h.href)}" data-greek-hit="${i}">
                  <div class="searchbar__title">${escapeHtml(h.label)} · <span lang="grc">${escapeHtml(h.form)}</span></div>
                </a>
              </li>`,
          )
          .join("");
        const total = greek.hits.length;
        rows += `
              <li class="searchbar__result">
                <a class="searchbar__link searchbar__link--more" href="${escapeHtml(fullSearchHref(q, bookKey, isGreekQuery(q) ? "" : "greek"))}">
                  <div class="searchbar__title">${total > GREEK_TRAY_LIMIT ? `All ${total} on the search page` : "On the search page"}</div>
                </a>
              </li>`;
      } else {
        lemmas = greek.lemmas;
        if (!lemmas.length) return;
        rows = lemmas
          .map((item, i) => {
            const line = gk.lemmaLine(item);
            return `
              <li class="searchbar__result">
                <button type="button" class="searchbar__link searchbar__link--button" data-greek-lemma="${i}">
                  <div class="searchbar__title"><span lang="grc">${escapeHtml(item.lemma)}</span>${escapeHtml(line.slice(item.lemma.length))}</div>
                </button>
              </li>`;
          })
          .join("");
      }

      group.innerHTML = `
        <div class="searchbar__group-title">Greek</div>
        <ol class="searchbar__results">${rows}</ol>
        ${greekCredit()}
      `;

      group.addEventListener("click", (e) => {
        const link = e.target.closest?.("[data-greek-hit]");
        // A Greek result is a link to Study at the word (greekHref).
        if (link) return;
        const btn = e.target.closest?.("[data-greek-lemma]");
        if (!btn) return;
        e.preventDefault();
        const item = lemmas[Number(btn.dataset.greekLemma)];
        if (!item) return;
        pinnedGreek = { id: item.id, text: item.lemma };
        input.value = item.lemma;
        clearGhost();
        // Re-render after this click has finished bubbling: the search clears
        // the list, and the outside-click handler would take the detached
        // button for a click outside the tray and close it.
        setTimeout(() => runSearch(item.lemma), 0);
      });

      groupsEl.append(group);
    }

    function titleFromUrl(u) {
      // Non-scripture URLs (e.g. article paths from the topic index) fall
      // back to the raw URL, matching the tray's original behavior.
      return scriptureResultTitle(u, String(u || ""));
    }

    function renderActiveFilters() {
      if (!activeFiltersEl) return;
      const pills = [];

      if (activeBook) {
        const bookLabel =
          bookSelect.selectedOptions?.[0]?.textContent ||
          bookKeyToLabel(activeBook);
        pills.push({
          label: bookLabel,
          clear() {
            activeBook = "";
            bookSelect.value = "";
          },
        });
      }

      // The Greek is no filter: the row of languages says it, and leaves it.
      if (activeMode && activeMode !== "all" && activeMode !== "greek") {
        pills.push({
          label: MODE_LABELS[activeMode] || activeMode,
          clear() {
            activeMode = "all";
            setPickedMode(modeSelect, "all");
          },
        });
      }

      if (!pills.length) {
        activeFiltersEl.hidden = true;
        activeFiltersEl.innerHTML = "";
        return;
      }

      activeFiltersEl.hidden = false;
      activeFiltersEl.innerHTML =
        pills
          .map(
            (p, i) =>
              `<button type="button" class="kit-btn kit-btn--tinted" data-pill-idx="${i}" aria-label="Clear filter: ${escapeHtml(p.label)}">${escapeHtml(p.label)}${icon("close", { size: 16 })}</button>`,
          )
          .join("") +
        (pills.length >= 2
          ? `<button type="button" class="kit-btn kit-btn--plain" data-clear-all>Clear all</button>`
          : "");

      function rerun() {
        renderActiveFilters();
        const q = input.value.trim();
        if (longEnough(q) || parseReference(q) || parseBookOnly(q))
          runSearch(q);
        else clearForShortQuery();
      }

      activeFiltersEl.querySelectorAll("[data-pill-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          pills[Number(btn.dataset.pillIdx)]?.clear();
          rerun();
        });
      });
      activeFiltersEl
        .querySelector("[data-clear-all]")
        ?.addEventListener("click", () => {
          activeBook = "";
          bookSelect.value = "";
          activeMode = "all";
          setPickedMode(modeSelect, "all");
          rerun();
        });
    }

    function filterSubjectUrlsByActiveFilters(items, opts = {}) {
      const bookFilter =
        typeof opts.bookOverride === "string" ? opts.bookOverride : activeBook;

      let out = Array.isArray(items) ? items.slice() : [];

      if (bookFilter) {
        out = out.filter((it) => {
          const p = parseScripturePath(it?.url);
          return p ? p.bookKey === bookFilter : false;
        });
      }

      return out;
    }

    async function runSearch(q) {
      const mySeq = ++searchSeq;
      showModeFor(modeSelect, q);
      syncGreek();
      syncSeeAll(q, activeBook);
      syncNotesLine(false);
      syncOffer(q);

      try {
        if (isCmd(q)) {
          showCommandMode(q);
          return;
        }

        const jump = parseReferenceJump(q);
        const hasJump = !!jump;

        // Show jump row (if any) AND keep searching for results.
        renderJump(jump);

        // If the user typed a reference or book-only query, ignore the active
        // book filter to avoid "I forgot I filtered" confusion and to allow
        // glossary/article hits to appear.
        const keywordBook = hasJump ? "" : activeBook;

        status.textContent = "Searching…";
        groupsEl.innerHTML = "";

        // A query with Greek letters or a Strong's number, or any query under
        // the Greek chosen, is searched in the Greek alone (BVJ, 2026-10-13):
        // no English group, no count for one, and no other index fetched.
        // The reader's own notebook is the exception (BA40, BVJ 2026-10-28):
        // under all types or the Greek chosen (E283), their notes holding the
        // Greek are listed too, ahead of it as on every other search.
        if (
          greekSearchEnabled() &&
          jump?.kind !== "ref" &&
          (isGreekQuery(q) || activeMode === "greek")
        ) {
          if (pinnedGreek && pinnedGreek.text !== q) pinnedGreek = null;
          const notes = greekListsNotes(activeMode);
          syncNotesLine(notes);
          const notebookPromise =
            desk && notes && desk.greekNotesOn()
              ? desk.search(q, { bookKey: keywordBook }).catch(() => null)
              : null;
          const greek = await withGreek()
            .then((m) =>
              m
                ? m.searchGreekAuto(base, q, {
                    near: false,
                    bookKey: keywordBook,
                    lemmaId: pinnedGreek ? pinnedGreek.id : null,
                  })
                : null,
            )
            .catch(() => null);
          if (mySeq !== searchSeq) return;
          const notebook = notebookPromise ? await notebookPromise : null;
          if (mySeq !== searchSeq) return;
          const nCount = notebook?.total ?? 0;
          const withNotebook = () => {
            if (!nCount) return;
            desk.renderTray(groupsEl, { notebook, query: q });
            const line = `${nCount} ${(notebook.nouns ?? ["Notebook match", "Notebook matches"])[nCount === 1 ? 0 : 1]}`;
            // "No Greek words match." loses its period beside the count.
            const said = status.textContent.replace(/\.$/, "");
            status.textContent = said ? `${said}${STATUS_SEP}${line}` : line;
          };
          // A command search (πίστις.gen, *.aor.impv) has its own group.
          if (greek?.kind === "commands") {
            renderGreekCommandsGroup(greek, q, keywordBook);
            withNotebook();
            renderActiveFilters();
            return;
          }
          // The word's verses wouldn't load: not "no matches" (GK3-9).
          // Or the index or module wouldn't (a null result, GK6-1).
          if (!greek || greek.failed) {
            greekFailedStatus(greek?.selected ? "The verses couldn’t be loaded." : "The Greek search couldn’t be loaded.");
            renderActiveFilters();
            return;
          }
          // One lemma's verses, or the lemmas to choose from.
          const greekCount = !greek
            ? 0
            : greek.selected
              ? greek.hits.length
              : greek.lemmas.length;
          status.textContent = !greekCount
            ? hasJump
              ? ""
              : "No Greek words match."
            : greek.selected
              ? `${greekCount} Greek match${greekCount === 1 ? "" : "es"}`
              : `${greekCount} Greek word${greekCount === 1 ? "" : "s"}`;
          if (greekCount) renderGreekGroup(greek, q, keywordBook);
          withNotebook();
          renderActiveFilters();
          return;
        }

        const qTrim = q.trim();
        const qUnquoted = qTrim.replace(/^"+|"+$/g, "").trim();
        const qPhrase = normalizePhrase(qUnquoted);

        // The chapters the topics index finds, as /search finds them: a whole
        // topic's, else every topic's that holds the one word typed (Q444).
        const { docs: topicDocs, loose } = topicMatches({ topicsList, topicsUrlMap }, qPhrase);
        const extraSubjectItems = filterSubjectUrlsByActiveFilters(
          topicDocs,
          { bookOverride: hasJump ? "" : undefined },
        ).map((it) =>
          topicsIndexSubjectItem({
            url: it.url,
            title: titleFromUrl(it.url),
            meta: { title: titleFromUrl(it.url) },
            anchors: [],
          }),
        );

        if (activeMode === "subject") {
          const { subject } = bucketSearchResults([], { extraSubjectItems });
          const subjectItems = subject.slice(0, 6).map((it) => ({
            title: it.d.title,
            href: it.d.url,
          }));

          const sCount = subject.length;

          // A recognized reference shows its jump row; zero counts under it
          // read as a failed search, so they are left out.
          status.textContent =
            hasJump && !sCount
              ? ""
              : `${sCount} ${sCount === 1 ? "chapter" : "chapters"}`;

          renderGroups({
            glossary: [],
            subject: subjectItems,
            articles: [],
            keyword: [],
            counts: { subject: sCount },
            q: qUnquoted,
            bookKey: keywordBook,
          });

          return;
        }

        // Scripture keyword search scans the verse index; Pagefind covers
        // glossary/articles. Start the verse-index fetch before awaiting
        // Pagefind so the two loads overlap on first use.
        const wantKeyword = activeMode === "all" || activeMode === "keyword";
        const versePromise = wantKeyword ? loadVerseIndex(base) : null;

        // The reader's notebook, searched here in the browser (D2), alongside.
        const wantDesk = Boolean(desk) && activeMode === "all";
        const notebookPromise = wantDesk
          ? desk.search(q, { bookKey: keywordBook }).catch(() => null)
          : null;

        // A book filter routes to scripture-only results, so skip Pagefind
        // then (glossary/article pages carry no book value; intro pages do,
        // but book-filtered searches stay scripture-only by design). A
        // Pagefind load failure degrades to verse-index-only results.
        let resolvedAll = [];
        if (!keywordBook) {
          const pf = await ensurePagefind();
          if (mySeq !== searchSeq) return;

          if (pf) {
            const { pfQuery } = buildPfQuery(q);
            const res = await pf.search(pfQuery);
            if (mySeq !== searchSeq) return;

            resolvedAll = await Promise.all(
              res.results.map(async (r, i) => {
                const d = await r.data();
                return enrichSearchResult(d, i, { qPhrase });
              }),
            );
            if (mySeq !== searchSeq) return;
          }
        }

        const verseIndex = versePromise ? await versePromise : null;
        if (mySeq !== searchSeq) return;
        // An index that didn't load is not "no verses match" (GF8a-3).
        const versesFailed = Boolean(versePromise) && !verseIndex;

        const notebook = notebookPromise ? await notebookPromise : null;
        if (mySeq !== searchSeq) return;
        const nCount = notebook?.total ?? 0;
        const commands = wantDesk ? desk.commandsFor(q) : [];

        const { hits: verseHits, correction: verseCorrection } = verseIndex
          ? searchVerses(verseIndex, q, { bookKey: keywordBook })
          : { hits: [], correction: "" };

        const {
          glossary: glossaryMatches,
          subject: subjectMatches,
          article: articleMatches,
          intro: introMatches,
        } = bucketSearchResults(resolvedAll, { extraSubjectItems });

        const glossaryItems = glossaryMatches.slice(0, 6).map((it) => ({
          title: glossaryTermFromResult(it.d, it.locs, qUnquoted),
          href: pickAnchorHref(it.d, it.locs),
        }));

        const subjectItems = subjectMatches.slice(0, 6).map((it) => ({
          title: it.d?.meta?.title ? it.d.meta.title : it.d.title || it.d.url,
          href: it?.d?.anchors?.length
            ? pickAnchorHref(it.d, it.locs)
            : it.d.url,
        }));

        const articleItems = articleMatches.slice(0, 6).map((it) => ({
          title: it.d?.meta?.title ? it.d.meta.title : it.d.title || it.d.url,
          href: pickAnchorHref(it.d, it.locs),
        }));

        // "Mark — Introduction", never the bare page title, so intro hits
        // can't read as scripture chapter results.
        const introItems = introMatches.slice(0, 6).map((it) => ({
          title: scriptureResultTitle(it.d?.url || "", it.d?.meta?.title || "Introduction"),
          href: pickAnchorHref(it.d, it.locs),
        }));

        // Verse-exact keyword results: "John 3:16" linking to /john-3#v16.
        // Most-relevant six first, as the Pagefind tray did.
        const keywordItems = rankVerseHits(verseHits)
          .slice(0, 6)
          .map((h) => ({
            label: verseHitLabel(h),
            href: verseHitHref(h),
            html: highlightVerseHit(h),
          }));

        const gCount = glossaryMatches.length;
        const sCount = subjectMatches.length;
        const aCount = articleMatches.length;
        const iCount = introMatches.length;
        const kCount = verseHits.length; // one match = one verse
        const sep = STATUS_SEP;

        // Only include counts for sections visible under the current mode
        const showG = activeMode === "all" || activeMode === "glossary";
        const showS = activeMode === "all" || activeMode === "subject";
        const showA = activeMode === "all" || activeMode === "article";
        const showI = activeMode === "all" || activeMode === "intro";
        const showK = activeMode === "all" || activeMode === "keyword";

        // With a jump row or a command showing, a zero count reads as a
        // failed search, so only the kinds that matched are listed. Each is
        // named as /search's tabs name it, never "topic" (SE-15).
        const parts = [];
        if (nCount)
          parts.push(`${nCount} ${(notebook.nouns ?? ["Notebook match", "Notebook matches"])[nCount === 1 ? 0 : 1]}`);
        if (showG && gCount)
          parts.push(`${gCount} glossary ${gCount === 1 ? "entry" : "entries"}`);
        if (showS && (sCount || !(hasJump || commands.length)))
          parts.push(`${sCount} ${sCount === 1 ? "chapter" : "chapters"}`);
        if (showI && iCount)
          parts.push(`${iCount} ${iCount === 1 ? "introduction" : "introductions"}`);
        if (showA && aCount)
          parts.push(`${aCount} ${aCount === 1 ? "article" : "articles"}`);
        if (showK && versesFailed) parts.push(VERSES_FAILED);
        else if (showK && (kCount || !(hasJump || commands.length)))
          parts.push(
            `${kCount} ${kCount === 1 ? "verse" : "verses"}` +
              (verseCorrection ? ` for “${verseCorrection}”` : ""),
          );
        status.textContent = parts.join(sep);
        // The verse index wouldn’t load, and loadVerseIndex forgets a failure,
        // so asking again can work (Audit 8, GF8a-3).
        if (showK && versesFailed) appendRetry();

        renderGroups({
          glossary: glossaryItems,
          subject: subjectItems,
          articles: articleItems,
          keyword: keywordItems,
          intros: introItems,
          counts: { subject: sCount, glossary: gCount },
          loose,
          q: qUnquoted,
          bookKey: keywordBook,
        });

        // Commands, then the notebook's matches, ahead of everything else.
        if (desk) {
          desk.renderTray(groupsEl, {
            commands,
            notebook,
            query: q,
            onRun: runDeskCommand,
          });
        }
        renderActiveFilters();

        const totalCount =
          nCount +
          commands.length +
          (showG ? gCount : 0) +
          (showS ? sCount : 0) +
          (showA ? aCount : 0) +
          (showI ? iCount : 0) +
          (showK ? kCount : 0);
        if (totalCount === 0 && !hasJump && !versesFailed) {
          if (qPhrase && qPhrase.includes(" ")) {
            const words = qPhrase
              .split(/\s+/)
              .filter((w) => w.length >= MIN_QUERY_LEN);
            if (words.length >= 2) {
              const wordLinks = words
                .map(
                  (w) =>
                    `<button type="button" class="searchbar__suggest-word" data-suggest="${escapeHtml(w)}">${escapeHtml(w)}</button>`,
                )
                .join(" · ");
              status.innerHTML = `No results for the exact phrase “${escapeHtml(qPhrase)}.” Try: ${wordLinks}`;
              status.querySelectorAll("[data-suggest]").forEach((btn) => {
                btn.addEventListener("click", () => {
                  input.value = btn.dataset.suggest;
                  runSearch(btn.dataset.suggest);
                });
              });
            }
          }

          const suggestions = fuzzyTopicSuggestions(qPhrase, topicsList, 3);
          if (suggestions.length) {
            const sugLinks = suggestions
              .map(
                (s) =>
                  `<button type="button" class="searchbar__suggest-word" data-suggest="${escapeHtml(s)}">${escapeHtml(s)}</button>`,
              )
              .join(" · ");
            const current =
              status.innerHTML ||
              status.textContent ||
              `No results for “${escapeHtml(qPhrase)}.”`;
            status.innerHTML = `${current}<br>Did you mean: ${sugLinks}`;
            status.querySelectorAll("[data-suggest]").forEach((btn) => {
              btn.addEventListener("click", () => {
                input.value = btn.dataset.suggest;
                runSearch(btn.dataset.suggest);
              });
            });
          }
        }
      } catch (err) {
        console.error(err);
        groupsEl.innerHTML = "";
        renderJump(null);
        status.textContent = "The search didn’t finish. Try again in a moment.";
      }
    }

    function submitSearch(opts = {}) {
      const forceSearch = !!opts.forceSearch;
      const q = input.value.trim();
      if (!q) return;

      clearGhost();

      // Enter on a ">" query runs the first command listed.
      if (isCmd(q)) {
        groupsEl.querySelector("[data-desk-command]")?.click();
        return;
      }

      if (!forceSearch) {
        // A reference, a book, or a book's introduction ("Matthew intro").
        const jump = parseReferenceJump(q);
        if (jump) {
          window.location.href = makeStudyJumpHref(jump);
          return;
        }
      }

      // On /search the page has searched the field already (search.js, on
      // Enter and on the form's submit); loading /search again with the same
      // words would only reload it.
      if (pinnedOpen) return;

      const url = new URL(
        fullBase,
        window.location.origin,
      );

      const { pfQuery, exactSingleToken } = buildPfQuery(q);
      // A Greek search ("*.pf", "ὁ") is never wrapped in the quotes a short
      // English word gets.
      url.searchParams.set(
        "q",
        exactSingleToken && !(greekSearchEnabled() && isGreekQuery(q)) ? pfQuery : q,
      );

      if (activeBook) url.searchParams.set("book", activeBook);
      if (activeMode && activeMode !== "all")
        url.searchParams.set("mode", activeMode);

      window.location.href = url.pathname + url.search;
    }

    function clearForShortQuery() {
      syncSeeAll("", "");
      syncNotesLine(false);
      offerSeq++;
      if (offerLine) offerLine.hidden = true;
      groupsEl.innerHTML = "";
      renderJump(null);
      clearGhost();
      status.textContent = `Type ${MIN_QUERY_LEN} or more letters to search.`;
    }

    bookSelect.addEventListener("change", () => {
      activeBook = bookSelect.value || "";
      const q = input.value.trim();
      openPanel();

      renderGhost(q);

      if (!q) {
        clearForShortQuery();
        renderActiveFilters();
        return;
      }
      if (longEnough(q) || parseReference(q) || parseBookOnly(q))
        runSearch(q);
      else clearForShortQuery();
      renderActiveFilters();
    });

    modeSelect.addEventListener("change", (e) => {
      notePickedMode(modeSelect, e);
      activeMode = pickedMode(modeSelect) || "all";
      if (activeMode !== "greek") englishMode = activeMode;
      showModeFor(modeSelect, input.value);
      syncGreek();
      const q = input.value.trim();
      openPanel();

      renderGhost(q);

      if (!q) {
        clearForShortQuery();
        renderActiveFilters();
        return;
      }
      runSearch(q);
      renderActiveFilters();
    });

    closeBtn.addEventListener("click", closePanel);

    document.addEventListener("click", (e) => {
      // The commands windows belong to the search they were opened from.
      if (e.target instanceof Element && e.target.closest("[data-greek-commands], [data-desk-commands]")) return;
      if (!owns(e.target)) closePanel();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closePanel();
    });

    let t = null;
    input.addEventListener("input", () => {
      const q = input.value;
      // A Greek-letter or Strong's query is the Greek's, whatever the reader picked.
      showModeFor(modeSelect, q);
      syncGreek();

      if (!q.trim()) {
        syncNotesLine(false);
        groupsEl.innerHTML = "";
        status.textContent = "";
        renderJump(null);
        clearGhost();
        return;
      }

      openPanel();

      renderGhost(q);

      // Keep 3-letter minimum for keyword search,
      // but allow 2-letter book-only detection to show jumps.
      const qt = q.trim();
      if (isCmd(qt)) {
        showCommandMode(qt);
        return;
      }
      if (
        !longEnough(qt) &&
        !parseReference(qt) &&
        !parseBookOnly(qt)
      ) {
        clearForShortQuery();
        return;
      }

      clearTimeout(t);
      t = setTimeout(() => runSearch(q.trim()), 120);
    });

    input.addEventListener("focus", () => {
      // Start loading topics on first focus so ghost suggestions are ready,
      // without blocking page load with an eager fetch.
      loadTopicsOnce().then(() => {
        renderGhost(input.value);
      });

      openPanel();
      const q = input.value;

      if (!q.trim()) {
        clearForShortQuery();
        return;
      }

      renderGhost(q);

      const qt = q.trim();
      if (isCmd(qt)) {
        showCommandMode(qt);
        return;
      }
      if (
        !longEnough(qt) &&
        !parseReference(qt) &&
        !parseBookOnly(qt)
      ) {
        clearForShortQuery();
        return;
      }

      // Yield to the browser so the focus visual update paints before
      // the heavy Pagefind import + search runs (improves INP).
      setTimeout(() => {
        runSearch(q.trim());
        renderActiveFilters();
      }, 0);
    });

    input.addEventListener("keydown", (e) => {
      // A key that is part of an IME or dead-key composition is the
      // composition's, not a completion or a submit (GK8-2).
      if (e.isComposing || e.keyCode === 229) return;
      if (
        (e.key === "Tab" || e.key === "ArrowRight") &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey
      ) {
        if (document.activeElement === input && caretIsAtEnd()) {
          const accepted = acceptCompletion();
          if (accepted) {
            e.preventDefault();
            const q = input.value.trim();
            if (
              longEnough(q) ||
              parseReference(q) ||
              parseBookOnly(q)
            )
              runSearch(q);
            return;
          }
        }
      }

      if (e.key !== "Enter") return;

      // If jump links are showing, Enter should jump (Shift+Enter = the
      // second link: Read View, or the Study Desk's Reading layout, E114)
      if (jumpLinksVisible()) {
        e.preventDefault();
        doJump(e.shiftKey);
        return;
      }

      e.preventDefault();
      submitSearch();
    });

    // --------------------------------------------------
    // Option C - tap ghost-rest span to accept completion
    // --------------------------------------------------
    if (ghostRest) {
      ghostRest.addEventListener("click", (e) => {
        e.stopPropagation();
        const accepted = acceptCompletion();
        if (accepted) {
          const q = input.value.trim();
          if (
            longEnough(q) ||
            parseReference(q) ||
            parseBookOnly(q)
          )
            runSearch(q);
        }
      });
    }

    // --------------------------------------------------
    // Option A - swipe right on input to accept completion
    // --------------------------------------------------
    const SWIPE_THRESHOLD_PX = 40;
    const SWIPE_AXIS_RATIO = 1.5;

    let swipeStartX = 0;
    let swipeStartY = 0;

    input.addEventListener(
      "touchstart",
      (e) => {
        const touch = e.changedTouches[0];
        swipeStartX = touch.clientX;
        swipeStartY = touch.clientY;
      },
      { passive: true },
    );

    input.addEventListener(
      "touchend",
      (e) => {
        if (ghost && !ghost.hidden) {
          const touch = e.changedTouches[0];
          const dx = touch.clientX - swipeStartX;
          const dy = Math.abs(touch.clientY - swipeStartY);
          if (dx >= SWIPE_THRESHOLD_PX && dx / (dy || 1) >= SWIPE_AXIS_RATIO) {
            const accepted = acceptCompletion();
            if (accepted) {
              const q = input.value.trim();
              if (
                longEnough(q) ||
                parseReference(q) ||
                parseBookOnly(q)
              )
                runSearch(q);
            }
          }
        }
      },
      { passive: true },
    );

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      submitSearch();
    });

    activeMode = initialMode;
    if (modeSelect) {
      addGreekMode(modeSelect);
      if (greekSearchEnabled() && !root.dataset.defaultMode) {
        // On /search the page has already set the menu from the address (it
        // may be "Greek"); keep that rather than resetting it to "All".
        activeMode = pickedMode(modeSelect) || "all";
      } else {
        modeSelect.value = initialMode;
      }
    }
    renderActiveFilters();
    closePanel();
  }
};

// Yield to the browser before running the heavy init so early
// interactions (taps, clicks) are not blocked (improves INP).
if ("requestIdleCallback" in window) {
  requestIdleCallback(_initSearchbars);
} else {
  setTimeout(_initSearchbars, 1);
}
