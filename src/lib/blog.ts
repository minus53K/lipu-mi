import { getCollection } from "astro:content";
import { excerpt, resolveArt } from "./post";
export const base = import.meta.env.BASE_URL;
export const posts = async () =>
  (await getCollection("blog", ({ data }) => !data.draft))
    .map((post) => ({
      ...post,
      cover: resolveArt(post.id, post.data.art),
      data: {
        ...post.data,
        description:
          post.data.description || excerpt(post.body ?? "") || post.data.title,
      },
    }))
    .sort(
      (a, b) =>
        b.data.date.getTime() - a.data.date.getTime() ||
        a.id.localeCompare(b.id),
    );
export const date = (value: Date) =>
  value.toISOString().slice(0, 10).replaceAll("-", " . ");
export const path = (id: string) => base + "lipu/" + id + "/";
