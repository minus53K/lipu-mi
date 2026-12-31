import { readFileSync } from "node:fs";
import { parse } from "yaml";
import codes from "./words.json";
import { unified } from "unified";
import markdown from "remark-parse";
import gfm from "remark-gfm";
import rehype from "remark-rehype";
import stringify from "rehype-stringify";

const words: Record<string, number> = codes;
const config = (file: string): Record<string, string> =>
  parse(readFileSync("src/lib/" + file + ".yaml", "utf8")) ?? {};
const names = config("names"),
  combinations = config("compounds");
const op: Record<string, string> = { stack: "-", auto: "&", scale: "+" };
const cp = String.fromCodePoint;
const known = (w: string) => Object.hasOwn(words, w);
const glyph = (w: string) => cp(words[w]);
const join: Record<string, string> = {
  "-": cp(0xf1995),
  "+": cp(0xf1996),
  "&": "\u200d",
};
const long = new Set(
  "a alasa anu awen kama ken kepeken lon nanpa open pi pini sona tawa wile n wa".split(
    " ",
  ),
);
const variants = new Set(
  "a akesi jaki kala ko meli mije mu mute olin pana sewi tenpo uta wile namako lanpan misikeke".split(
    " ",
  ),
);
const scaleBases = new Set(
  "akesi anpa ante awen ijo jan jo kala kili kiwen ko kon kulupu lawa len lipu luka lupa mama mani meli mije monsi mu mun musi nanpa nasa nena nimi noka open pilin poka poki sama selo sike sin sinpin sitelen sona soweli suli suno telo toki tomo tu uta utala walo weka wile namako leko tonsi soko epiku".split(
    " ",
  ),
);
const esc = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const literal = (s: string) => {
  const cls = /[a-z]/i.test(s) ? "literal roman" : "literal";
  return '<span class="' + cls + '">' + esc(s) + "</span>";
};
const unit = (s: string) => '<span class="unit">' + s + "</span>";
type Piece = { la: string; sp: string; raw?: string; word?: string; cells?: string[]; latinHtml?: string };
// A space separates glyph cells; '+' separates words sharing a single cell.
const hint = (key:string, html:string) => '<span data-gloss="'+key+'">'+html+'</span>';
const latinText = (items:Piece[]) => items.map(p=>p.latinHtml ?? (p.raw
  ? p.la.split(' ').map(w=>hint(w,w)).join(' ') : esc(p.la))).join('');
const separate = (w:string) => hint(w,glyph(w));
type Warn = (message: string) => void;
const plain = (s: string): Piece => ({ la: s, sp: literal(s) });
const sequence = (items: Piece[]) =>
  items
    .map((p, i) => {
      if (p.la.trim() || !items[i - 1]?.raw || !items[i + 1]?.raw) return p.sp;
      return "<wbr>";
    })
    .join("");

export function typeset(source: string, warn: Warn = console.warn) {
  const tokens =
    source.match(
      /\{\{[^{}\n]*\}\}|[A-Z][a-zA-Z]*\{[^{}\n]*\}|[a-zA-Z]+(?::1\b|[←→↑↓↖↗↘↙])?|\s+|./gu,
    ) ?? [];
  let i = 0;
  const pair = (a: string, b: string, mode: string): Piece => {
    const la = a + " " + b;
    if (mode === "!" || (b === "kijetesantakalu" && mode !== "-")) {
      if (mode !== "!") warn("Unsupported scaling: " + la);
      const raw = glyph(a) + glyph(b);
      return { la, raw, sp: separate(a) + "<wbr>" + separate(b), cells:[a,b] };
    }
    if (mode === "+" && !scaleBases.has(a))
      warn("Check overlapping strokes: " + la);
    const raw = glyph(a) + join[mode] + glyph(b);
    return { la, raw, sp: hint(a+'+'+b,unit(raw)), cells:[a+'+'+b] };
  };
  function group(depth = 0): Piece[] {
    const list: Piece[] = [];
    while (i < tokens.length && !(depth && tokens[i] === ")")) {
      const t = tokens[i++];
      if (t.startsWith("{{")) {
        list.push(plain(t.slice(2, -2)));
        continue;
      }
      if (/^[A-Z]/.test(t)) {
        const [name, override] = t.split("{");
        const named = (html: string) =>
          '<span data-name="' + esc(name) + '">' + html + "</span>";
        const latinHtml = named(esc(name));
        const fallback = named(literal(name));
        const entry =
          override?.slice(0, -1) ??
          (Object.hasOwn(names, name) ? names[name] : "");
        const parts = String(entry).trim().split(/\s+/);
        if (!parts.every(known)) {
          warn("Unknown name or spelling: " + name);
          list.push({ la: name, latinHtml, sp: fallback });
          continue;
        }
        const frame = cp(0xf1990) + parts.map(glyph).join("") + cp(0xf1991);
        list.push({ la: name, latinHtml, sp: adaptive(named(frame), fallback) });
        continue;
      }
      if (known(t) && tokens[i] === "(" && depth < 20) {
        i++;
        const body = group(depth + 1),
          closed = tokens[i] === ")";
        if (closed) i++;
        const latin = body
          .map((x) => x.la)
          .join("")
          .trim();
        const suffix = body.filter((x) => x.la.trim());
        const ok =
          closed &&
          long.has(t) &&
          suffix.length &&
          suffix.every(
            (x) =>
              x.raw && !x.raw.includes(glyph("a") + join["&"] + glyph("a")),
          );
        const fallback = separate(t) + "<wbr>" + sequence(body);
        const cells=[t,...suffix.flatMap(x=>x.cells??[x.la])];
        if (!ok)
          warn(
            "Plain form used for " +
              t +
              "(" +
              latin +
              (closed ? ")" : " … missing )"),
          );
        const raw =
          glyph(t) +
          cp(0xf1997) +
          suffix.map((x) => x.raw).join("") +
          cp(0xf1998);
        list.push({
          la: (t + " " + latin).trim(),
          latinHtml: (hint(t,t)+' '+latinText(body).trim()).trim(),
          sp: ok ? adaptive(hint(cells.join(' '),raw), fallback) : fallback,
        });
        continue;
      }
      if (known(t) && /^[&+!-]$/.test(tokens[i]) && known(tokens[i + 1])) {
        const mode = tokens[i++],
          b = tokens[i++];
        if (/^[&+!-]$/.test(tokens[i]) && known(tokens[i + 1])) {
          const parts = [t, b];
          while (/^[&+!-]$/.test(tokens[i]) && known(tokens[i + 1])) {
            i++;
            parts.push(tokens[i++]);
          }
          warn("Compound chain split: " + parts.join(" "));
          list.push({
            la: parts.join(" "),
            latinHtml: parts.map(w=>hint(w,w)).join(" "),
            sp: parts.map(separate).join("<wbr>"),
          });
          continue;
        }
        list.push(pair(t, b, mode));
        continue;
      }
      if (known(t)) {
        const raw = glyph(t);
        list.push({ la: t, raw, sp: hint(t,raw), word: t });
        continue;
      }
      if (/^ni[←→↑↓↖↗↘↙]$/.test(t)) {
        const raw = glyph("ni") + "\u200d" + t.slice(2);
        list.push({ la: "ni", sp: hint("ni",unit(raw)), raw });
        continue;
      }
      if (t.endsWith(":1") && known(t.slice(0, -2))) {
        const la = t.slice(0, -2);
        if (!variants.has(la)) warn("Unknown variant: " + t);
        const raw = glyph(la) + (variants.has(la) ? "\ufe00" : "");
        list.push({ la, sp: hint(la,unit(raw)), raw });
        continue;
      }
      if (t === "." || t === ":") {
        // Keep the native full-width punctuation attached to the preceding word.
        const mark = cp(t === "." ? 0xf199c : 0xf199d);
        list.push({ la: t, sp: '<span class="sp-stop">\u2060' + mark + '</span>' });
        continue;
      }
      if (/^[,;!?…—–“”‘’「」『』。，！？：；、()"]$/u.test(t)) {
        list.push({ la: t, sp: '<span class="sp-mark">' + esc(t) + '</span>' });
        continue;
      }
      if (/^[a-z]/.test(t)) warn("Unknown word: " + t);
      list.push(/^\s+$/.test(t) ? { la: t, sp: " " } : plain(t));
    }
    const result: Piece[] = [];
    for (let j = 0; j < list.length; j++) {
      const a = list[j].word,
        b = list[j + 2]?.word;
      const mode = op[combinations[a + " " + b]];
      if (a && b && mode && /^[ \t]+$/.test(list[j + 1].la)) {
        result.push(pair(a, b, mode));
        j += 2;
      } else result.push(list[j]);
    }
    return result;
  }
  const parts = group(),
    la = parts.map((x) => x.la).join("");
  return { la, sp: sequence(parts), latinHtml:latinText(parts) };
}
function adaptive(raw: string, fallback: string) {
  return (
    '<span class="adaptive"><span class="full">' +
    raw +
    '</span><span class="short">' +
    fallback +
    "</span></span>"
  );
}
export function dual(s: string, warn?: Warn) {
  if (!s.trim()) return s;
  const { latinHtml, sp } = typeset(s, warn);
  return (
    '<span class="latin">' +
    latinHtml +
    '</span><span class="glyphs" aria-hidden="true">' +
    sp +
    "</span>"
  );
}
export function article(source: string, file = "", onlyLatin = false) {
  const processor = unified()
    .use(markdown)
    .use(gfm)
    .use(rehype)
    .use(stringify, { allowDangerousHtml: true });
  const tree = processor.runSync(processor.parse(source));
  function walk(n: any) {
    if (n.type === "text" && n.value.trim()) {
      const warn = (msg: string) =>
        console.warn(file + ":" + n.position?.start.line + " " + msg);
      if (onlyLatin) n.value = typeset(n.value, warn).la;
      else {
        n.type = "raw";
        n.value = dual(n.value, warn);
      }
    } else if (!["code", "pre", "script", "style"].includes(n.tagName))
      n.children?.forEach(walk);
  }
  walk(tree);
  return processor.stringify(tree);
}
