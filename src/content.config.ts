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

const projects = defineCollection({
  loader: file('src/data/projects.json'),
  schema: z.object({
    order: z.number(),
    title: z.string().min(1),
    role: z.string().min(1),
    years: z.string().min(1),
    outcome: z.string().min(1),
    image: z.string().min(1),
    imageAlt: z.string().min(1),
    link: z.string().url().optional(),
  }),
});

const experience = defineCollection({
  loader: file('src/data/experience.json'),
  schema: z.object({
    order: z.number(),
    group: z.enum(['Education', 'Industry']),
    when: z.string().min(1),
    title: z.string().min(1),
    place: z.string().min(1),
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

export const collections = { themes, projects, experience, publications, studies };
