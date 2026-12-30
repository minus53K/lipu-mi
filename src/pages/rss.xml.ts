import rss from "@astrojs/rss";
import { posts, path } from "../lib/blog";
import { typeset } from "../lib/sitelen";
import type { APIRoute } from "astro";
export const GET: APIRoute = async ({ site }) =>
  rss({
    title: "lipu mi",
    description: "lipu mi pi toki pona",
    site: new URL(import.meta.env.BASE_URL, site!),
    items: (await posts()).map(({ data, id }) => ({
      title: typeset(data.title).la,
      description: typeset(data.description).la,
      pubDate: data.date,
      link: path(id),
    })),
  });
