import { z } from 'zod';

const token = z.object({ $value: z.unknown(), $type: z.string() });
const group = z.record(z.string(), token);
const extractionSchema = z.object({
  color: group,
  font: group,
  typography: group,
  spacing: group,
  radius: group,
  shadow: group.optional(),
  $extensions: z.record(z.string(), z.unknown()).optional(),
});
const recipeSchema = z.object({
  fontFamily: z.string(),
  fontSize: z.string(),
  fontWeight: z.coerce.number().positive(),
});

function pixels(value: unknown): number {
  if (typeof value !== 'string' || !/^-?\d+(?:\.\d+)?px$/.test(value))
    throw new Error(`Expected a pixel measurement: ${String(value)}`);
  return Number(value.slice(0, -2));
}

export function normalizeFontFamily(stack: string): string {
  return stack
    .split(',')[0]
    .trim()
    .replace(/^["']|["']$/g, '')
    .replace(/^figma(Sans|Mono)$/, 'Figma $1');
}

// Adapt the supplied extractor's $value groups for preview only; source exports stay intact.
export function normalizeExtractedTokens(input: unknown) {
  const source = extractionSchema.parse(input);
  const recipes = Object.values(source.typography).map((entry) => recipeSchema.parse(entry.$value));
  const fonts = Object.values(source.font).map((entry) => {
    const stack = z.string().min(1).parse(entry.$value);
    const family = normalizeFontFamily(stack);
    const weights = recipes
      .filter((recipe) => recipe.fontFamily === stack)
      .map((recipe) => recipe.fontWeight);
    return {
      family,
      weights: [...new Set(weights)].sort((a, b) => a - b),
    };
  });
  if (!fonts.length) throw new Error('Extraction must include at least one font');
  return {
    name: 'Extracted design reference',
    colors: Object.fromEntries(
      Object.entries(source.color)
        .filter(([, entry]) => entry.$type === 'color')
        .map(([name, entry]) => [
          name,
          z
            .string()
            .regex(/^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/i)
            .parse(entry.$value),
        ]),
    ),
    typography: {
      family: fonts[0].family,
      weights: fonts[0].weights,
      scale: [...new Set(recipes.map((recipe) => pixels(recipe.fontSize)))].sort((a, b) => a - b),
    },
    fonts,
    spacing: [...new Set(Object.values(source.spacing).map((entry) => pixels(entry.$value)))].sort(
      (a, b) => a - b,
    ),
    shadows: Object.entries(source.shadow ?? {}).map(([name, entry]) => ({
      name,
      value: z.string().parse(entry.$value),
    })),
    radius: Object.fromEntries(
      Object.entries(source.radius).map(([name, entry]) => [
        name,
        typeof entry.$value === 'string' && /^\d+(?:\.\d+)?%$/.test(entry.$value)
          ? entry.$value
          : pixels(entry.$value),
      ]),
    ),
  };
}
