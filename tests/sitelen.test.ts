import test from "node:test";
import assert from "node:assert/strict";
import { article, typeset } from "../src/lib/sitelen";
import words from "../src/lib/words.json";
import glosses from "../src/lib/glosses.json";
test("Glosses cover the lexicon and do not split shaped runs", () => {
  assert.deepEqual(Object.keys(glosses).sort(),Object.keys(words).sort());
  const r=typeset("pi(toki+pona mute)");
  assert.ok(r.sp.includes('data-gloss="pi toki+pona mute"'));
  assert.equal(r.latinHtml.match(/data-gloss/g)?.length,4);
  assert.equal(r.la,"pi toki pona mute");
  assert.doesNotMatch(article("{{mi}} Sonja `jan`"), /data-gloss/);
});
const cp = String.fromCodePoint;
const sp = (s: string) => typeset(s).sp;
test("Dictionary rules, manual modes and boundaries", () => {
  assert.ok(sp("jan pona").includes(cp(0xf1995)));
  assert.ok(sp("jan+pona").includes(cp(0xf1996)));
  assert.ok(sp("jan&pona").includes("\u200d"));
  assert.equal(sp("jan!pona").includes(cp(0xf1995)), false);
  assert.ok(!sp("jan, pona").includes(cp(0xf1995)));
  assert.ok(!sp("jan pona+mute").includes(cp(0xf1995)));
  assert.equal(typeset("jan-pona li toki!pona.").la, "jan pona li toki pona.");
});
test("Only explicit long glyphs and supported combinations", () => {
  assert.ok(!sp("pi sona mute").includes(cp(0xf1997)));
  assert.ok(sp("pi(toki+pona mute)").includes(cp(0xf1997)));
  assert.ok(sp("pi(toki+pona mute)").includes(cp(0xf1996)));
  assert.equal(typeset("tawa(tomo mi)").la, "tawa tomo mi");
  const notes: string[] = [];
  for (const s of [
    "pi(jan Sonja)",
    "pi(a&a mute)",
    "pi(sona, mute)",
    "nimi(pona)",
    "tomo+jan-pona",
    "jan+kijetesantakalu",
  ]) {
    const out = typeset(s, (m) => notes.push(m));
    assert.ok(!out.sp.includes(cp(0xf1997)));
  }
  assert.equal(notes.length, 6);
  const nested = typeset("tawa(tomo pi(jan pona))", () => {});
  assert.equal(nested.la, "tawa tomo pi jan pona");
  assert.equal(nested.sp.split(cp(0xf1997)).length, 2);
});
test("Names are protected from automatic combinations", () => {
  assert.match(sp("Sonja"), /data-name="Sonja"/);
  assert.match(sp("Sunkan{suno ken}"), /data-name="Sunkan"/);
  assert.doesNotMatch(sp("{{Sonja}}"), /data-name/);
  assert.ok(sp("Sonja").includes(cp(0xf1990)));
  assert.equal(typeset("Sonja{sona olin nasa jaki a}").la, "Sonja");
  assert.ok(!sp("Ja{jan pona}").includes(cp(0xf1995)));
  const notes: string[] = [];
  assert.match(typeset("Sela", (s) => notes.push(s)).sp, /Sela/);
  assert.equal(notes.length, 1);
  assert.equal(typeset("{{lipu-mi}}").la, "lipu-mi");
});
test("Native marks stay in sitelen pona, outside protected Latin text", () => {
  const sentence = "ni: jan!pona li toki. seme? a!";
  const result = typeset(sentence);
  assert.equal(result.la, "ni: jan pona li toki. seme? a!");
  assert.ok(result.sp.includes(cp(0xf199c)));
  assert.ok(result.sp.includes(cp(0xf199d)));
  assert.equal(result.sp.match(/sp-mark/g)?.length, 2);
  assert.doesNotMatch(sp("{{English: text.}}"), /sp-mark|sp-stop/);
  assert.ok(!sp("sewi:1").includes(cp(0xf199d)));
});
test("Both scripts mark proper names and preserve Markdown emphasis", () => {
  for (const name of ["Sonja", "Sunkan{suno ken}", "Sela"]) {
    const result = typeset(name, () => {});
    const key = 'data-name="' + result.la + '"';
    assert.ok(result.latinHtml.includes(key));
    assert.ok(result.sp.includes(key));
  }
  const html = article("[*{{Fairy of the Moon}}*](https://example.org)");
  assert.match(html, /<em>.*class="literal roman">Fairy of the Moon.*<\/em>/);
  assert.doesNotMatch(html, /data-name/);
});
test("Quoted notes preserve linked italics and end before the body", () => {
  const html = article("> {{A translation of }}[*{{Fairy of the Moon}}*](https://example.org){{ by ZUN.}}\n\njan li toki.");
  assert.match(html, /<blockquote>.*<a href="https:\/\/example.org"><em>.*Fairy of the Moon.*<\/em><\/a>.*<\/blockquote>\s*<p>.*data-gloss="jan"/s);
  assert.doesNotMatch(html, /\*|\{\{/);
});
test("Variants and arrows", () => {
  assert.ok(sp("ni→").includes("\u200d→"));
  assert.ok(sp("olin:1").includes("\ufe00"));
  assert.equal(typeset("ni→ li sewi:1").la, "ni li sewi");
});
test("Markdown links, inline code, fenced code, tables and HTML escaping", () => {
  const html = article(
    "[jan pona](https://example.org/a+b) " +
      String.fromCharCode(96) +
      "jan+pona" +
      String.fromCharCode(96) +
      "\n\n~~~\npi(sona mute)\n~~~\n\n|jan!pona|mi|\n|---|---|\n|toki|pona|",
  );
  assert.match(html, /href="https:\/\/example.org\/a\+b"/);
  assert.match(html, /<code>jan\+pona<\/code>/);
  assert.ok(html.includes("<pre><code>pi(sona mute)"));
  assert.ok(html.includes("<table>"));
  assert.ok(!article("{{&lt;script&gt;}}").includes("<script>"));
});
