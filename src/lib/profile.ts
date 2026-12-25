import { z } from 'astro/zod';
import base from '../data/profile.json';

const optionalUrl = z.union([z.literal(''), z.string().url()]);

const schema = z.object({
  displayName: z.string().min(1),
  shortName: z.string().min(1),
  publishingName: z.string().min(1),
  siteUrl: z.string().url(),
  headline: z.string().min(1),
  supportingLine: z.string().min(1),
  description: z.string().min(1),
  position: z.string().min(1),
  programme: z.string().min(1),
  university: z.string().min(1),
  startYear: z.number().int(),
  advisor: z.object({ name: z.string().min(1), url: z.string().url() }),
  openTo: z.string().min(1),
  currentlyExploring: z.string(),
  about: z.array(z.string().min(1)).min(1),
  contactHeading: z.string().min(1),
  email: z.string().email(),
  linkedin: z.string().url(),
  orcid: optionalUrl,
  googleScholar: optionalUrl,
  cv: z.string(),
  photo: z.string(),
  aboutPhoto: z.string().default(''),
  aboutPhotoAlt: z.string().default(''),
  goatcounter: z.string(),
});

let overrides = {};
if (process.env.SITE_FIXTURES) {
  overrides = (await import('../../tests/fixtures/profile-overrides.json')).default;
}

// A bad edit to profile.json stops the build here with a readable message.
export const profile = schema.parse({ ...base, ...overrides });
