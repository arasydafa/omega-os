import { Badge, Markdown } from '@omega-os/ui';
import uiPkg from '@omega-os/ui/package.json';
import changelog from '../../../../../CHANGELOG.md?raw';

/** Drop the file's own title and intro so the page header is the only one. */
const BODY = changelog.slice(changelog.indexOf('\n## ') + 1);

export function ChangelogPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-navy-text">Changelog</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight md:text-4xl">What changed, release by release</h1>
        </div>
        <Badge tone="navy">current v{uiPkg.version}</Badge>
      </header>
      <article className="rounded-ot-lg border border-ot-border bg-ot-surface p-5 md:p-7">
        <Markdown source={BODY} />
      </article>
    </div>
  );
}
