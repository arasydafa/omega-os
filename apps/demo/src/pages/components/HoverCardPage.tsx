import { Badge, HoverCard } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

function Profile() {
  return (
    <div className="grid gap-1">
      <p className="text-[13px] font-semibold">Ada Lovelace</p>
      <p className="text-xs text-ot-muted">Maintainer. 42 reports, joined 2023.</p>
    </div>
  );
}

export function HoverCardPage() {
  return (
    <ComponentPage
      title="HoverCard"
      desc="A preview that opens when the pointer rests on a link or avatar. Extra context, never the only way to reach something."
      badges={
        <>
          <Badge tone="navy">hover or focus</Badge>
          <Badge tone="grey">delays</Badge>
          <Badge tone="grey">ignores touch</Badge>
        </>
      }
      importCode={`import { HoverCard } from '@omega-os/ui';

<HoverCard trigger={<a href="/u/ada">@ada</a>}>
  <p>Ada Lovelace</p>
</HoverCard>`}
      preview={
        <div className="flex min-h-[160px] items-start">
          <p className="text-sm">
            Reviewed by{' '}
            <HoverCard trigger={<a href="#ada" className="font-semibold text-navy-text underline">@ada</a>}>
              <Profile />
            </HoverCard>{' '}
            yesterday.
          </p>
        </div>
      }
      variants={[
        {
          id: 'position',
          title: 'Position and delays',
          desc: 'Opens after 300 ms and closes 150 ms after the pointer leaves, so it can travel into the card. Both are props.',
          code: `<HoverCard position="right" openDelay={0} closeDelay={400} trigger={<a href="#">@ada</a>}>…</HoverCard>`,
          demo: (
            <div className="flex min-h-[120px] items-center pl-1">
              <HoverCard
                position="right"
                openDelay={0}
                closeDelay={400}
                trigger={<a href="#ada" className="font-semibold text-navy-text underline">@ada (no delay)</a>}
              >
                <Profile />
              </HoverCard>
            </div>
          ),
        },
      ]}
      propsRows={[
        { name: 'trigger', type: 'ReactElement', defaultValue: '-', desc: 'Focusable element (link or button) that opens the card. Receives aria-describedby while open.' },
        { name: 'children', type: 'ReactNode', defaultValue: '-', desc: 'Preview content.' },
        { name: 'position', type: "'top' | 'bottom' | 'left' | 'right'", defaultValue: "'bottom'", desc: 'Preferred side. Flips between top and bottom when there is no room.' },
        { name: 'openDelay', type: 'number', defaultValue: '300', desc: 'Milliseconds before opening.' },
        { name: 'closeDelay', type: 'number', defaultValue: '150', desc: 'Milliseconds before closing.' },
        { name: 'className', type: 'string', defaultValue: "''", desc: 'Extra classes on the card.' },
      ]}
      doDont={{
        doTitle: 'Preview only',
        doBody: 'Show a summary of what the link leads to. The full content lives on the page it points to.',
        dontTitle: 'Actions',
        dontBody: 'Do not put the only way to do something in a hover card. Use Popover for interactive content.',
      }}
      a11y={[
        'Opens on keyboard focus as well as hover. ESC closes it.',
        'The trigger gets aria-describedby while the card is open, so screen readers hear the preview.',
        'Touch taps follow the link and never open the card.',
        'The card is not in the tab order. Keep its content non-essential.',
      ]}
      rules={[
        'The trigger must be a link or button so keyboard users can reach it.',
        'Click-to-open panels with controls are Popover. Short text hints are Tooltip.',
        'The card renders in a portal, flips and stays inside the viewport.',
      ]}
      prev={{ to: '/components/popover', label: 'Popover' }}
      next={{ to: '/components/progress', label: 'Progress' }}
    />
  );
}
