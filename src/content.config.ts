import { defineCollection, z } from 'astro:content';
import { file } from 'astro/loaders';

// Test builds (SITE_FIXTURES=1) read publications and studies from tests/fixtures,
// so the "show only when there is content" rules can be checked both ways.
const dataDir = process.env.SITE_FIXTURES ? 'tests/fixtures' : 'src/data';

const themes = defineCollection({
  loader: file('src/data/themes.json'),
  schema: z.object({
    order: z.number(),
    title: z.string().min(1),
    question: z.string().min(1),
  }),
});

const tools = defineCollection({
  loader: file('src/data/tools.json'),
  schema: z.object({
    order: z.number(),
    kind: z.enum(['Method', 'Craft', 'Making']),
    name: z.string().min(1),
    meaning: z.string().min(1),
    label: z.string().min(1),
    project: z.string().min(1),
    meta: z.string().min(1),
    outcome: z.string().min(1),
    body: z.string().min(1),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    quote: z.string().optional(),
    quoteBy: z.string().optional(),
  }),
});

const publications = defineCollection({
  loader: file(`${dataDir}/publications.json`),
  schema: z.object({
    title: z.string().min(1),
    authors: z.array(z.string().min(1)).min(1),
    year: z.number().int(),
    venue: z.string().min(1),
    type: z.enum(['peer-reviewed', 'preprint', 'poster', 'workshop', 'essay']),
    status: z.string().optional(),
    links: z
      .object({ pdf: z.string().url().optional(), doi: z.string().url().optional(), other: z.string().url().optional() })
      .default({}),
  }),
});

const studies = defineCollection({
  loader: file(`${dataDir}/studies.json`),
  schema: z.object({
    title: z.string().min(1),
    question: z.string().min(1),
    methods: z.array(z.string()).default([]),
    status: z.string().min(1),
    summary: z.string().min(1),
  }),
});

export const collections = { themes, tools, publications, studies };
