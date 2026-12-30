import { unified } from "unified";
import markdown from "remark-parse";
import gfm from "remark-gfm";
import { existsSync } from "node:fs";
import type { RootContent } from "mdast";

const drawings = ["tea", "cat", "night", "rain", "plant", "letter"];
export function validArt(s: string) {
  return (
    !s ||
    drawings.includes(s) ||
    s === "none" ||
    (/^\/images\/[^\\?#%:]+\.(png|jpe?g|webp|avif|gif|svg)$/i.test(s) &&
      s
        .slice(1)
        .split("/")
        .every((part) => !!part && part !== "." && part !== ".."))
  );
}
export function resolveArt(id: string, art?: string | null) {
  if (art === "none") return null;
  if (art && !validArt(art)) throw Error("Invalid cover path: " + art);
  if (art?.startsWith("/images/")) {
    if (!existsSync("public" + art)) {
      console.warn(
        id + " missing cover: public" + art + " (using text layout)",
      );
      return null;
    }
    return {
      src: art.slice(1).split("/").map(encodeURIComponent).join("/"),
      photo: true,
    };
  }
  let hash = 0;
  for (const c of id) hash = (Math.imul(hash, 31) + c.codePointAt(0)!) >>> 0;
  return {
    src: "art/" + (art || drawings[hash % drawings.length]) + ".svg",
    photo: false,
  };
}

const parser = unified().use(markdown).use(gfm);
function text(node: RootContent): string {
  if (node.type === "text") return node.value;
  if (
    node.type === "break" ||
    node.type === "inlineCode" ||
    node.type === "image" ||
    node.type === "imageReference"
  )
    return " ";
  if (node.type === "delete") return "";
  return "children" in node ? node.children.map(text).join("") : "";
}
function paragraph(nodes: RootContent[]): string {
  for (const node of nodes) {
    if (node.type === "paragraph") {
      const value = text(node).replace(/\s+/g, " ").trim();
      if (value) return value;
    } else if (
      node.type === "blockquote" ||
      node.type === "list" ||
      node.type === "listItem"
    ) {
      const value = paragraph(node.children);
      if (value) return value;
    }
  }
  return "";
}
export function excerpt(body: string, limit = 96) {
  const p = paragraph(parser.parse(body).children);
  if (p.length <= limit) return p;
  // Cut only at word boundaries outside long glyphs, names and literal text.
  let depth = 0,
    end = 0;
  for (let i = 0; i < p.length; i++) {
    if ("({".includes(p[i])) depth++;
    if (")}".includes(p[i])) depth = Math.max(depth - 1, 0);
    if (!depth && p[i] === " ") {
      if (i > limit && end) break;
      end = i;
      if (i >= limit) break;
    }
  }
  return end ? p.slice(0, end) + "…" : p;
}
