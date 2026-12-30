import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { validArt } from "./lib/post";
export const collections = {
  blog: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
    schema: z.object({
      title: z.string(),
      date: z.coerce.date(),
      description: z.string().trim().nullish(),
      art: z
        .string()
        .trim()
        .refine(
          validArt,
          "Use an illustration name, none, or /images/file.webp",
        )
        .nullish(),
      artAlt: z.string().optional(),
      draft: z.boolean().default(false),
      sample: z.boolean().default(false),
    }),
  }),
};
