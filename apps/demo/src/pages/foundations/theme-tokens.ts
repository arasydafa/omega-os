/** Reads the real tokens.css so the docs table can never drift from the stylesheet. */

export interface TokenRow {
  name: string;
  light: string;
  dark: string | null;
}
export interface TokenGroup {
  label: string;
  rows: TokenRow[];
}

/** Body of the first rule that starts with `selector`, or '' when it is missing. */
function ruleBody(css: string, selector: RegExp): string {
  const m = selector.exec(css);
  if (!m) return '';
  const start = css.indexOf('{', m.index) + 1;
  return css.slice(start, css.indexOf('}', start));
}

function declarations(body: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const m of body.matchAll(/(--ot-[\w-]+)\s*:\s*([^;]+);/g)) out.set(m[1], m[2].trim());
  return out;
}

export function parseTokens(css: string): TokenGroup[] {
  const lightBody = ruleBody(css, /:root,\s*\.light\s*\{/);
  const dark = declarations(ruleBody(css, /^\.dark\s*\{/m));
  const groups: TokenGroup[] = [];
  let current: TokenGroup | null = null;
  for (const line of lightBody.split('\n')) {
    const label = /^\s*\/\*\s*(.+?)\s*\*\/\s*$/.exec(line);
    if (label) {
      current = { label: label[1].replace(/\s*[—-]\s.*$/, ''), rows: [] };
      groups.push(current);
      continue;
    }
    const decl = /^\s*(--ot-[\w-]+)\s*:\s*([^;]+);/.exec(line);
    if (!decl) continue;
    if (!current) {
      current = { label: 'Fonts', rows: [] };
      groups.push(current);
    }
    current.rows.push({ name: decl[1], light: decl[2].trim(), dark: dark.get(decl[1]) ?? null });
  }
  return groups.filter((g) => g.rows.length > 0);
}

export function isColor(value: string): boolean {
  return /^(#[0-9a-f]{3,8}|rgba?\()/i.test(value);
}
