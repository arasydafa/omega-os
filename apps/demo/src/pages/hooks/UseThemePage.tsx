import { Badge, Button, useTheme } from '@omega-os/ui';
import { Moon, Sun } from 'lucide-react';
import { ComponentPage } from '../ComponentPage.js';

function Live() {
  const { theme, setTheme, toggle } = useTheme();
  return (
    <div className="grid w-full gap-3">
      <p className="text-sm text-ot-muted" aria-live="polite">
        The theme is <strong className="text-ot-text">{theme}</strong>. These buttons change the whole docs page, the same as the header
        toggle.
      </p>
      <div className="flex flex-wrap gap-2.5">
        <Button variant="secondary" icon={<Sun size={16} />} onClick={() => setTheme('light')}>
          Light
        </Button>
        <Button variant="secondary" icon={<Moon size={16} />} onClick={() => setTheme('dark')}>
          Dark
        </Button>
        <Button onClick={(e) => toggle({ x: e.clientX, y: e.clientY })}>Toggle with reveal</Button>
      </div>
    </div>
  );
}

export function UseThemePage() {
  return (
    <ComponentPage
      title="useTheme"
      desc="Light and dark theme in one hook: the dark class on html, remembered in localStorage, following the system until the user chooses."
      badges={
        <>
          <Badge tone="navy">hook</Badge>
          <Badge tone="grey">no provider</Badge>
        </>
      }
      importCode={`import { useTheme } from '@omega-os/ui';

function ThemeButton() {
  const { theme, toggle } = useTheme();
  return (
    <button onClick={(e) => toggle({ x: e.clientX, y: e.clientY })}>
      {theme === 'dark' ? 'Light' : 'Dark'}
    </button>
  );
}`}
      preview={<Live />}
      variants={[
        {
          id: 'set',
          title: 'Set a theme directly',
          desc: 'setTheme applies the class and remembers the choice. Omit the origin from toggle and the change is instant.',
          code: `const { setTheme } = useTheme();
<button onClick={() => setTheme('dark')}>Dark</button>`,
          demo: <span className="text-sm text-ot-muted">Same as the Dark button above.</span>,
        },
        {
          id: 'key',
          title: 'Your own storage key',
          desc: 'Use a different key when several apps share a domain.',
          code: `const { theme } = useTheme({ storageKey: 'my-app-theme' });`,
          demo: <span className="text-sm text-ot-muted">Defaults to omega-theme.</span>,
        },
        {
          id: 'flash',
          title: 'Avoid the first-paint flash',
          desc: 'The hook runs after the first render. Add the small inline script from Dark mode to index.html so the class is set before paint. The hook then simply agrees with it.',
          code: `<script>
  var t = localStorage.getItem('omega-theme');
  var dark = t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.classList.toggle('dark', dark);
</script>`,
          demo: <span className="text-sm text-ot-muted">This docs site does exactly this.</span>,
        },
      ]}
      propsRows={[
        { name: 'theme', type: "'light' | 'dark'", defaultValue: '-', desc: 'Returned. The theme showing now.' },
        { name: 'setTheme', type: '(theme) => void', defaultValue: '-', desc: 'Returned. Apply and remember a theme.' },
        { name: 'toggle', type: '(origin?: { x, y }) => void', defaultValue: '-', desc: 'Returned. Flip the theme. Pass the click position for the circular reveal.' },
        { name: 'storageKey', type: 'string', defaultValue: "'omega-theme'", desc: 'Option. localStorage key for the saved choice.' },
      ]}
      propsNote="The dark class on html is the single source of truth, so the hook also stays correct when something else changes it. Other tabs stay in sync through the storage event."
      rules={[
        'Use the hook in one place that renders the toggle, or anywhere that needs the value. All instances stay in sync.',
        'Never branch on the theme to pick colors. Use the semantic classes such as bg-ot-surface.',
        'Keep the pre-paint script in index.html, or the page flashes light before it turns dark.',
      ]}
      prev={{ to: '/components/container', label: 'Container' }}
      next={{ to: '/hooks/use-breakpoint', label: 'useBreakpoint' }}
    />
  );
}
