import { z } from 'zod';
import { normalizeExtractedTokens } from './extracted-tokens';

const tokensSchema = z.object({
  name: z.string().min(1),
  colors: z.record(z.string().min(1), z.string().regex(/^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/i)),
  typography: z.object({
    family: z.string().min(1),
    weights: z.array(z.number().int().positive()),
    scale: z.array(z.number().positive()),
  }),
  spacing: z.array(z.number()),
  radius: z.record(
    z.string().min(1),
    z.union([z.number().nonnegative(), z.string().regex(/^\d+(?:\.\d+)?%$/)]),
  ),
  shadows: z.array(z.object({ name: z.string(), value: z.string() })).optional(),
  fonts: z.array(z.object({ family: z.string(), weights: z.array(z.number()) })).optional(),
});

export type Tokens = z.infer<typeof tokensSchema>;
export function parseTokens(content: string): Tokens {
  const input = JSON.parse(content);
  return tokensSchema.parse(
    input && typeof input === 'object' && 'color' in input && 'font' in input
      ? normalizeExtractedTokens(input)
      : input,
  );
}
