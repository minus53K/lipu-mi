import { getCollection } from "astro:content";
export const base = import.meta.env.BASE_URL;
export const posts = async () =>
  (await getCollection("blog", ({ data }) => !data.draft)).sort(
    (a, b) =>
      b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id),
  );
export const date = (value: Date) =>
  value.toISOString().slice(0, 10).replaceAll("-", " . ");
export const path = (id: string) => base + "lipu/" + id + "/";
