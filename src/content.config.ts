import { defineCollection, type SchemaContext } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { contrast } from './contrast';
import { disciplines } from './disciplines';
import css from './styles/global.css?raw';

// Tokens live in global.css only, so read the page background from there.
const paper = /--color-paper:\s*(#[0-9a-f]{6})/i.exec(css)?.[1];
if (!paper) throw new Error('--color-paper not found in global.css');

const media = ({ image }: SchemaContext) => {
  const shared = {
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    label: z.string().optional(),
    caption: z.string().optional(),
    /** Edge to keep when the box crops the picture. Defaults to the centre. */
    keep: z.literal('left').optional(),
  };
  return z.discriminatedUnion('kind', [
    z.object({ kind: z.literal('image'), src: image(), alt: z.string().min(1), ...shared }),
    z.object({
      kind: z.literal('video'),
      /** H.264 file, served from public/. */
      src: z.string(),
      /** Smaller AV1 file for browsers that support it. */
      av1: z.string().optional(),
      poster: image(),
      /** What happens in the video. */
      alt: z.string().min(1),
      ...shared,
    }),
    /** An asset Hans still has to supply. */
    z.object({ kind: z.literal('placeholder'), name: z.string(), ...shared }),
  ]);
};

const work = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/work' }),
  schema: (context) =>
    z
      .object({
        title: z.string(),
        summary: z.string().max(120),
        disciplines: z.array(z.enum(disciplines)).min(1),
        tags: z.array(z.string()).max(3),
        order: z.number(),
        accent: z
          .string()
          .regex(/^#[0-9a-f]{6}$/i)
          .refine((hex) => contrast(hex, paper) >= 4.5, 'accent needs 4.5:1 contrast on the page')
          .optional(),
        // Not "layout": MDX treats that key as a layout file to import.
        mediaLayout: z.enum(['full', 'pair', 'pair-wide']),
        media: z.array(media(context)).min(1).max(2),
        /** 16:9 case study hero. */
        hero: media(context),
        facts: z.object({
          type: z.string(),
          team: z.string(),
          role: z.string(),
          timeline: z.string(),
          tools: z.string(),
          visit: z.array(z.object({ label: z.string(), href: z.url() })).optional(),
        }),
        draft: z.boolean(),
      })
      .refine((data) => data.media.length === (data.mediaLayout === 'full' ? 1 : 2), {
        message: 'mediaLayout "full" needs 1 media item; "pair" and "pair-wide" need 2.',
        path: ['media'],
      }),
});

const playground = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/playground' }),
  schema: (context) =>
    z.object({
      title: z.string(),
      types: z.array(z.string()).min(1),
      media: z.array(media(context)).min(1),
      caption: z.string(),
      order: z.number(),
    }),
});

const objects = defineCollection({
  loader: file('./src/content/objects/objects.json'),
  schema: ({ image }) =>
    z.object({
      number: z.number().int().min(1).max(12),
      name: z.string(),
      story: z.string(),
      silver: image().optional(),
      color: image().optional(),
    }),
});

export const collections = { work, playground, objects };
