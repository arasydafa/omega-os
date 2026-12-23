import { Alert, Badge, Button } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

function Pane({ dark }: { dark?: boolean }) {
  return (
    <div className={`${dark ? 'dark' : 'light'} min-w-[200px] flex-1 rounded-ot-lg border border-ot-border bg-ot-bg p-4 text-ot-text`}>
      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-ot-muted">{dark ? 'dark' : 'light'}</p>
      <div className="grid gap-2">
        <div className="rounded-ot-md border border-ot-border bg-ot-surface p-3 text-sm">Surface</div>
        <Button size="sm">Primary</Button>
        <Alert tone="success" title="Saved.">
          Status colors adapt too.
        </Alert>
      </div>
    </div>
  );
}

export function DarkModePage() {
  return (
    <ComponentPage
      title="Dark mode"
      desc="One class on the html element flips every token. Light is the default."
      badges={
        <>
          <Badge tone="navy">class strategy</Badge>
          <Badge tone="grey">no flash on load</Badge>
        </>
      }
      importCode={`import { toggleThemeReveal } from '@omega-os/ui';

toggleThemeReveal(x, y, () => document.documentElement.classList.toggle('dark'));`}
      preview={
        <div className="flex w-full flex-wrap gap-3">
          <Pane />
          <Pane dark />
        </div>
      }
      previewNote="Both panes are live and independent of the page theme. Each wrapper sets its own light or dark class."
      variants={[
        {
          id: 'toggle',
          title: 'Toggle and remember',
          desc: 'Flip the class, then store the choice so it survives a reload.',
          code: `const root = document.documentElement;
const dark = root.classList.toggle('dark');
localStorage.setItem('omega-theme', dark ? 'dark' : 'light');`,
          demo: <span className="text-sm text-ot-muted">This docs site uses exactly this.</span>,
        },
        {
          id: 'scoped',
          title: 'Force a theme on one section',
          desc: 'Add dark or light to any element and everything inside uses that theme, whatever the page is set to. Useful for a dark hero on a light page, or the previews on this page.',
          code: `<section className="dark">...always dark...</section>
<section className="light">...always light...</section>`,
          demo: <span className="text-sm text-ot-muted">The two panes above are exactly this.</span>,
        },
        {
          id: 'no-flash',
          title: 'Avoid the flash',
          desc: 'Set the class before the first paint with a tiny inline script in index.html, or the page flashes light before it turns dark.',
          code: `<script>
  var t = localStorage.getItem('omega-theme');
  var dark = t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.classList.toggle('dark', dark);
</script>`,
          demo: <span className="text-sm text-ot-muted">Falls back to the system preference.</span>,
        },
        {
          id: 'reveal',
          title: 'Circular reveal',
          desc: 'toggleThemeReveal runs your toggle inside a view transition that wipes outward from the click. It applies the change once even when view transitions are unsupported, and it is instant under reduced motion.',
          code: `<button onClick={(e) => toggleThemeReveal(e.clientX, e.clientY, flip)}>Theme</button>`,
          demo: <span className="text-sm text-ot-muted">Try the theme button in the header.</span>,
        },
      ]}
      propsRows={[
        { name: 'toggleThemeReveal', type: '(x, y, apply) => void', defaultValue: '-', desc: 'Runs apply inside a circular reveal.' },
        { name: '.light / .dark', type: 'CSS class', defaultValue: '-', desc: 'Sets the theme for an element and its children.' },
        { name: 'readRevealTokens', type: '(root?) => RevealTokens', defaultValue: '-', desc: 'Reads duration and easing from the tokens.' },
        { name: 'REVEAL_DURATION_FALLBACK', type: '650', defaultValue: '-', desc: 'Used when the token is missing or zero.' },
        { name: 'REVEAL_EASING_FALLBACK', type: 'cubic-bezier(...)', defaultValue: '-', desc: 'Used when the token is missing.' },
      ]}
      propsNote="Everything else in dark mode is CSS variables in tokens.css under .dark."
      rules={[
        'Use semantic classes such as bg-ot-surface. Never write dark: variants for colors.',
        'Brand navy and maroon are the same in both themes. Their tinted backgrounds adapt.',
        'Check every new screen in both themes before shipping.',
      ]}
      prev={{ to: '/foundations/icons', label: 'Icons' }}
      next={{ to: '/foundations/theme-customization', label: 'Theme customization' }}
    />
  );
}
