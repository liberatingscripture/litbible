// Opens every link that leaves the site in a new tab (owner, 2026-10-01).
//
// Run over rendered HTML at build time, like the scripture linker: the chapter
// JSON, the intro files and the articles keep their plain `<a href>`, because
// the apps read those and a `target` is a website decision. The pass adds
// `target="_blank"` and `rel="noopener noreferrer"` to an anchor whose href is
// an absolute http(s) address on another host, and touches nothing else:
//
//   - a link to litbible.net (any spelling) stays in the tab, since the site's
//     own articles sometimes write their own address in full;
//   - an anchor that already has a `target` keeps it (a hand-written one wins),
//     though a missing `rel` is still filled in;
//   - a `rel` that exists is kept and extended, never replaced, so `external`
//     on the app-store buttons survives.
//
// Pure: no fs, no Astro. The hand-written anchors in .astro files can't pass
// through it (they aren't a string at build time), so they carry the same two
// attributes by hand; keep the two in step.
//
// holdNewTabTails, below, keeps the punctuation after such a link with it,
// for the new-tab mark kit.css draws (BVJ, Checkpoint A, Q6).

const OWN_HOSTS = new Set(["litbible.net", "www.litbible.net"]);

const ANCHOR_RE = /<a\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi;
const ATTR_RE = (name) => new RegExp(`(\\s${name}\\s*=\\s*)("([^"]*)"|'([^']*)')`, "i");

/**
 * True when `href` leads to an http(s) address on a host that isn't this site.
 * It is read as a browser reads it, on a page of this site, so the spellings a
 * browser forgives (`https:\\evil.example/`, `http:evil.example`,
 * `https://litbible.net:443@evil.example/`) count for where they really go
 * (SEC-3). An address a browser couldn't follow goes nowhere, so it isn't one.
 */
export function isExternalHref(href) {
  let url;
  try {
    url = new URL(href, "https://litbible.net/");
  } catch {
    return false;
  }
  return (url.protocol === "http:" || url.protocol === "https:") && !OWN_HOSTS.has(url.hostname);
}

function attrValue(tag, name) {
  const m = ATTR_RE(name).exec(tag);
  return m ? (m[3] ?? m[4]) : null;
}

function withRel(tag) {
  const wanted = ["noopener", "noreferrer"];
  const m = ATTR_RE("rel").exec(tag);
  if (!m) return tag.replace(/\s*\/?>$/, (end) => ` rel="${wanted.join(" ")}"${end}`);
  const have = (m[3] ?? m[4]).split(/\s+/).filter(Boolean);
  const merged = [...have, ...wanted.filter((w) => !have.includes(w))];
  return tag.replace(ATTR_RE("rel"), `$1"${merged.join(" ")}"`);
}

/** Punctuation that closes on the word before it, with no space between. */
const TAIL_RE = /^[.,;:!?)\]”’]+/;
const TAIL_OPEN = '<span class="newtab-tail">';

/**
 * Wraps a link that opens a new tab, with the punctuation that follows it at
 * once, in `<span class="newtab-tail">`, so the new-tab mark (kit.css) comes
 * after the punctuation instead of between the link's last word and it (BVJ,
 * 2026-11-17, of the license's link: "The period should be up against the
 * '4.0'"; Checkpoint A, Q6). A link followed by a space or a word is left
 * alone, and so is one already held, so running it twice changes nothing.
 */
export function holdNewTabTails(html) {
  if (!html || !html.includes("_blank")) return html;
  let out = "";
  let from = 0;
  for (const m of html.matchAll(ANCHOR_RE)) {
    const start = m.index;
    if (start < from) continue;
    const tag = m[0];
    if (attrValue(tag, "target") !== "_blank") continue;
    const close = html.toLowerCase().indexOf("</a>", start + tag.length);
    if (close < 0) continue;
    const end = close + "</a>".length;
    const tail = TAIL_RE.exec(html.slice(end));
    if (!tail || html.slice(0, start).endsWith(TAIL_OPEN)) continue;
    out += html.slice(from, start) + TAIL_OPEN + html.slice(start, end) + tail[0] + "</span>";
    from = end + tail[0].length;
  }
  return out + html.slice(from);
}

/** Adds target="_blank" and rel="noopener noreferrer" to the external anchors in `html`. */
export function openExternalLinks(html) {
  if (!html || !html.includes("<a")) return html;
  return html.replace(ANCHOR_RE, (tag) => {
    const href = attrValue(tag, "href");
    if (href == null || !isExternalHref(href.replace(/&amp;/g, "&"))) return tag;
    let out = withRel(tag);
    if (attrValue(out, "target") == null) {
      out = out.replace(/\s*\/?>$/, (end) => ` target="_blank"${end}`);
    }
    return out;
  });
}
