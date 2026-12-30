import { test } from "node:test";
import assert from "node:assert/strict";
import { excerpt, resolveArt, validArt } from "../src/lib/post";
import { typeset } from "../src/lib/sitelen";

test("Artwork selection is stable, with explicit overrides", () => {
  assert.deepEqual(resolveArt("suno"), resolveArt("suno", null));
  assert.match(resolveArt("suno")!.src, /^art\/.+\.svg$/);
  assert.equal(resolveArt("suno", "none"), null);
  assert.equal(resolveArt("suno", "cat")?.src, "art/cat.svg");
  assert.ok(validArt("/images/ma kasi.webp"));
  for (const bad of [
    "/images/../private.png",
    "/images/x.html",
    "https://site/a.jpg",
    "/images/%2e%2e/a.jpg",
  ])
    assert.ok(!validArt(bad));
});
test("Excerpt uses the first prose paragraph and preserves typesetting", () => {
  const body =
    "# mi\n\n![alt](a.png)\n\n~~~\ncode\n~~~\n\nmi **lukin** e [tomo](url) pi(jan pona).\n\nala";
  assert.equal(excerpt(body), "mi lukin e tomo pi(jan pona).");
  assert.equal(typeset(excerpt(body)).la, "mi lukin e tomo pi jan pona.");
  assert.equal(excerpt("# mi\n\n`code`"), "");
  assert.equal(
    excerpt("mi lukin e tomo pi(jan pona) lon ma.", 23),
    "mi lukin e tomo…",
  );
  assert.equal(
    excerpt("mi toki tawa Sonja{sona olin nasa jaki a}.", 27),
    "mi toki tawa…",
  );
});
