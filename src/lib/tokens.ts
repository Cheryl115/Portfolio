// Turns the design system's tokens.json into CSS custom properties,
// so the site's colours, type, spacing, radii and shadows come from one file.
import tokens from '../data/tokens.json';

type Entry = { name: string; value: unknown };

function resolveColor(name: string, seen = new Set<string>()): string {
  const entry = (tokens.color.tokens as Entry[]).find((t) => t.name === name);
  if (!entry) throw new Error(`Unknown colour token: ${name}`);
  let value = entry.value as string | Record<string, string>;
  if (typeof value === 'object') value = value.light;
  const alias = /^\{(.+)\}$/.exec(value);
  if (alias) {
    if (seen.has(alias[1])) throw new Error(`Colour alias loop at ${name}`);
    seen.add(name);
    return resolveColor(alias[1], seen);
  }
  return value;
}

export function tokensCss(): string {
  const lines: string[] = [];
  for (const t of tokens.color.tokens as Entry[]) lines.push(`--${t.name}: ${resolveColor(t.name)};`);
  for (const family of ['spacing', 'radius', 'shadow'] as const) {
    for (const t of (tokens as any)[family].tokens as Entry[]) lines.push(`--${t.name}: ${t.value};`);
  }
  for (const [key, stack] of Object.entries(tokens.type.families)) lines.push(`--font-${key}: ${stack};`);
  for (const group of tokens.type.groups as any[]) {
    for (const s of group.styles) {
      lines.push(`--type-${s.name}-size: ${s.fontSize};`);
      lines.push(`--type-${s.name}-line: ${s.lineHeight};`);
      lines.push(`--type-${s.name}-weight: ${s.fontWeight};`);
      if (s.letterSpacing) lines.push(`--type-${s.name}-tracking: ${s.letterSpacing};`);
    }
  }
  return `:root{${lines.join('')}}`;
}
