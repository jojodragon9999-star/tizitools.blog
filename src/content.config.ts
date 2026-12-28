import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const pillars = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pillars' }),
  schema: z.object({
    pageId: z.string(),
    title: z.string(),
    seoTitle: z.string(),
    description: z.string(),
    canonicalPath: z.string(),
    primaryKeyword: z.string(),
    secondaryKeywords: z.array(z.string()),
    primaryIntent: z.string(),
    topicLevel: z.number().int(),
    contentGrade: z.enum(['S++', 'S+', 'S', 'A', 'B', 'C', 'T']),
    committedHanChars: z.number().int(),
    directAnswer: z.string(),
    updatedAt: z.string(),
    evidenceIds: z.array(z.string()),
    limitations: z.string(),
    parentTitle: z.string().optional(),
    parentHref: z.string().optional(),
    relatedTools: z.array(z.object({ title: z.string(), href: z.string() })).default([]),
    nextSteps: z.array(z.object({ title: z.string(), href: z.string(), desc: z.string().optional() })).default([]),
  }),
});

export const collections = { pillars };
