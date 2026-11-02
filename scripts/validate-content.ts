/**
 * Validate every app's frontmatter and the site config.
 *
 *   npm run validate                          # placeholders are warnings
 *   NODE_ENV=production STRICT=1 npm run validate   # placeholders are errors
 *
 * Exit code 1 on any error. Runs with Node's built-in type stripping.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parse } from 'yaml';
import { PLACEHOLDERS, siteConfig } from '../site.config.ts';
import { type Issue, isStrict, splitFrontmatter, validateApp, validateSite } from '../src/lib/validate.ts';

const root = resolve(import.meta.dirname, '..');
const appsDir = join(root, 'src/content/apps');
const legalDir = join(root, 'src/content/legal');
const publicDir = join(root, 'public');
const strict = isStrict(process.env);

const issues: Issue[] = [];

const cnamePath = join(publicDir, 'CNAME');
issues.push(
  ...validateSite(siteConfig, PLACEHOLDERS, {
    strict,
    cname: existsSync(cnamePath) ? readFileSync(cnamePath, 'utf8') : null,
  }),
);

const files = existsSync(appsDir) ? readdirSync(appsDir).filter((f) => f.endsWith('.md')).sort() : [];
if (files.length === 0) issues.push({ file: 'src/content/apps', level: 'warning', message: 'no apps found' });

for (const name of files) {
  const rel = `src/content/apps/${name}`;
  const slug = name.replace(/\.md$/, '');
  const parts = splitFrontmatter(readFileSync(join(appsDir, name), 'utf8'));
  if (!parts) {
    issues.push({ file: rel, level: 'error', message: 'missing --- frontmatter block' });
    continue;
  }
  let data: unknown;
  try {
    data = parse(parts.frontmatter);
  } catch (err) {
    issues.push({ file: rel, level: 'error', message: `invalid YAML: ${(err as Error).message}` });
    continue;
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    issues.push({ file: rel, level: 'error', message: 'frontmatter must be a YAML mapping' });
    continue;
  }
  issues.push(
    ...validateApp(rel, slug, data as Record<string, unknown>, {
      strict,
      hasPrivacyOverride: existsSync(join(legalDir, slug, 'privacy.md')),
      publicFileExists: (p) => existsSync(join(publicDir, p.replace(/^\//, ''))),
    }),
  );
}

const errors = issues.filter((i) => i.level === 'error');
const warnings = issues.filter((i) => i.level === 'warning');
for (const i of issues) {
  const line = `${i.level === 'error' ? 'ERROR' : 'warn '} ${i.file}: ${i.message}`;
  if (i.level === 'error') console.error(line);
  else console.warn(line);
}
console.log(
  `validate-content: ${files.length} app(s), ${errors.length} error(s), ${warnings.length} warning(s)${strict ? ' [strict]' : ''}`,
);
process.exit(errors.length > 0 ? 1 : 0);
