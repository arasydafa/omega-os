import { OMEGA_ICONS } from '@omega-os/ui';
import { ICON_COMPONENTS } from './icon-components.js';

export function IconsDemo() {
  return (
    <section className="rounded-ot-lg border border-ot-border bg-ot-surface p-5">
      <h2 className="mb-1 text-lg font-bold">Icons</h2>
      <p className="mb-4 text-sm text-ot-muted">
        {OMEGA_ICONS.length} approved lucide icons. Same list as preview and docs. No emoji.
      </p>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-2">
        {OMEGA_ICONS.map((name) => {
          const Cmp = ICON_COMPONENTS[name];
          return (
            <div key={name} className="grid place-items-center gap-1.5 rounded-ot-sm border border-ot-border bg-ot-bg px-2 py-2.5 text-center">
              <Cmp size={18} />
              <code className="font-mono text-[10px] text-ot-muted [overflow-wrap:anywhere]">{name}</code>
            </div>
          );
        })}
      </div>
    </section>
  );
}
