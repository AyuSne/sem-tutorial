import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const chapters = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/chapters' }),
  schema: z.object({
    chapterNumber: z.number().int().min(1).max(8),
    slug: z.string(),
    shortTitle: z.string(),
    fullTitle: z.string(),
    group: z.enum(['main', 'appendix']),
    sourceFile: z.string(),
    sourceSha256: z.string(),
    authorFigureCount: z.number().int().nonnegative(),
    mathCount: z.number().int().nonnegative(),
  }),
});

export const collections = { chapters };
