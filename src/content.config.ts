import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
export const collections = {
  blog: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
    schema: z.object({
      title: z.string(),
      date: z.coerce.date(),
      description: z.string(),
      art: z
        .enum(["tea", "cat", "night", "rain", "plant", "letter"])
        .default("letter"),
      draft: z.boolean().default(false),
      sample: z.boolean().default(false),
    }),
  }),
};
