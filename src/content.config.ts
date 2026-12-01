import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Legal pages: one Markdown file per language → src/content/legal/<lang>/<imprint|privacy>.md */
const legal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/legal' }),
  schema: z.object({
    updated: z.coerce.date(),
  }),
});

export const collections = { legal };
