import React from 'react';
import { Activity, Cpu, MessageSquarePlus, Terminal, Workflow } from 'lucide-react';
import { buildFeedbackIssueUrl } from '../src/lib/feedback';
import { APP_VERSION } from '../src/lib/version';
import '../src/styles.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const handleOpenFeedback = () => {
    const isStandalone =
      typeof window !== 'undefined' &&
      (window.matchMedia('(display-mode: standalone)').matches ||
        Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
    const url = buildFeedbackIssueUrl(APP_VERSION.full, {
      viewportWidth: typeof window !== 'undefined' ? window.innerWidth : undefined,
      viewportHeight: typeof window !== 'undefined' ? window.innerHeight : undefined,
      devicePixelRatio: typeof window !== 'undefined' ? window.devicePixelRatio : undefined,
      coarsePointer:
        typeof window !== 'undefined' ? window.matchMedia('(pointer: coarse)').matches : undefined,
      maxTouchPoints: typeof navigator !== 'undefined' ? (navigator.maxTouchPoints ?? 0) : 0,
      isStandalone,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="hub-shell">
      <header className="hub-header">
        <div className="hub-header-inner">
          <a href="/" className="hub-brand" title={`SchaltFlow Hub ${APP_VERSION.full}`}>
            <Workflow size={20} color="#38bdf8" />
            <span>SchaltFlow</span>
            <span className="hub-brand-version">{APP_VERSION.short}</span>
          </a>

          <nav className="hub-nav" aria-label="SchaltFlow Apps">
            <a href="/logic/" className="nav-link logic">
              <Cpu size={15} />
              <span className="nav-label">Logic</span>
            </a>
            <a href="/analog/" className="nav-link analog">
              <Activity size={15} />
              <span className="nav-label">Analog</span>
            </a>
            <a href="/digital/" className="nav-link digital">
              <Terminal size={15} />
              <span className="nav-label">Digital</span>
            </a>
            <button
              type="button"
              className="icon-btn"
              onClick={handleOpenFeedback}
              title="フィードバック・不具合報告 (GitHub Issue)"
              aria-label="フィードバック・不具合報告 (GitHub Issue)"
            >
              <MessageSquarePlus size={15} />
            </button>
          </nav>
        </div>
      </header>

      <main className="hub-main">{children}</main>

      <footer className="hub-footer">
        <div className="hub-footer-inner">
          <span>SchaltFlow Suite — Local-First Circuit &amp; Logic Workbench</span>
          <span>
            Powered by Cloudflare Workers &amp; D1 ·{' '}
            <a
              href="https://github.com/jj1urg/SchaltFlow"
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'underline' }}
            >
              GitHub
            </a>
          </span>
        </div>
      </footer>

      {/* Mobile Touch Bottom Quick-Switch Dock */}
      <nav className="mobile-bottom-dock" aria-label="モバイルアプリ切替">
        <a href="/" className="dock-item active" aria-current="page">
          <Workflow size={18} />
          <span>ハブ</span>
        </a>
        <a href="/logic/" className="dock-item logic">
          <Cpu size={18} />
          <span>Logic</span>
        </a>
        <a href="/analog/" className="dock-item analog">
          <Activity size={18} />
          <span>Analog</span>
        </a>
        <a href="/digital/" className="dock-item digital">
          <Terminal size={18} />
          <span>Digital</span>
        </a>
      </nav>
    </div>
  );
}
