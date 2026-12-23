import { Component, lazy, Suspense } from 'react';
import type { ReactNode } from 'react';

export interface MarkdownProps {
  source: string;
  className?: string;
}

// react-markdown and remark-gfm are optional peer dependencies. They load on
// first render, so apps that never use <Markdown> never pay for them.
const MarkdownRenderer = lazy(() => import('./MarkdownRenderer.js'));

function PlainText({ source, className, busy }: MarkdownProps & { busy?: boolean }) {
  return (
    <div aria-busy={busy || undefined} className={`whitespace-pre-wrap font-sans text-sm text-ot-muted ${className ?? ''}`}>
      {source}
    </div>
  );
}

/** Falls back to plain text when the optional peers are not installed. */
class MissingPeerBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error(
      '[@omega-os/ui] Markdown could not load. Install the optional peers: npm i react-markdown remark-gfm',
      error,
    );
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function Markdown({ source, className = '' }: MarkdownProps) {
  return (
    <MissingPeerBoundary fallback={<PlainText source={source} className={className} />}>
      <Suspense fallback={<PlainText source={source} className={className} busy />}>
        <MarkdownRenderer source={source} className={className} />
      </Suspense>
    </MissingPeerBoundary>
  );
}
