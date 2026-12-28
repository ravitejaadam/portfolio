import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Github,
  ShieldAlert,
  X,
} from 'lucide-react';

export default function ProjectDrawer({ project, onClose }) {
  const [renderedProject, setRenderedProject] = useState(project);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (project) {
      setRenderedProject(project);
      setIsClosing(false);
      return undefined;
    }

    if (!renderedProject) return undefined;

    setIsClosing(true);
    const timer = setTimeout(() => {
      setRenderedProject(null);
      setIsClosing(false);
    }, 280);
    return () => clearTimeout(timer);
  }, [project, renderedProject]);

  useEffect(() => {
    if (!renderedProject) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [renderedProject, onClose]);

  if (!renderedProject) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-project-title"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-[#0A0D12]/75 backdrop-blur-sm transition-opacity duration-300 ease-out ${
          isClosing ? 'opacity-0' : 'animate-backdrop-in'
        }`}
      />

      {/* Slide-Over Panel */}
      <aside
        className={`relative z-10 flex h-full w-full max-w-2xl flex-col overflow-y-auto border-l border-[rgba(148,163,184,0.18)] bg-[#0A0D12] shadow-2xl transition-transform duration-300 ease-out ${
          isClosing ? 'translate-x-full' : 'animate-drawer-in'
        }`}
      >
        {/* Sticky Drawer Header */}
        <div className="sticky top-0 z-20 flex items-start justify-between gap-4 border-b border-[rgba(148,163,184,0.14)] bg-[#0A0D12]/90 px-6 py-5 backdrop-blur-md">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#22D3EE]">
                System Architecture
              </span>
              {renderedProject.telemetry && (
                <span className="rounded border border-[#34D399]/30 bg-[#34D399]/10 px-2 py-0.5 font-mono text-[10px] text-[#34D399]">
                  {renderedProject.telemetry.metric}
                </span>
              )}
            </div>
            <h2
              id="drawer-project-title"
              className="mt-2 text-2xl font-bold tracking-tight text-[#F3F4F6]"
            >
              {renderedProject.title}
            </h2>
            <p className="mt-0.5 text-sm text-[#94A3B8]">{renderedProject.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-[rgba(148,163,184,0.18)] bg-[#11161F] p-2 text-[#94A3B8] transition-colors hover:border-[#22D3EE]/40 hover:text-[#F3F4F6]"
            aria-label="Close project drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 space-y-8 px-6 py-6">
          {/* Problem Statement */}
          <section>
            <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
              Problem Statement
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#F3F4F6]/90">
              {renderedProject.problemStatement}
            </p>
          </section>

          {/* Architecture Pipeline */}
          <section>
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
                Architecture Pipeline
              </h3>
              <span className="font-mono text-[11px] text-[#94A3B8]">
                {renderedProject.pipeline.length} stages
              </span>
            </div>

            {/* Compact flow strip */}
            <div className="mt-3 flex flex-wrap items-center gap-1.5 rounded-lg border border-[rgba(148,163,184,0.14)] bg-[#11161F] px-3.5 py-2.5 font-mono text-[11px]">
              {renderedProject.architectureStrip.map((step, idx) => (
                <span key={step} className="inline-flex items-center gap-1.5">
                  <span className="text-[#F3F4F6]">{step}</span>
                  {idx < renderedProject.architectureStrip.length - 1 && (
                    <ArrowRight className="h-3 w-3 text-[#22D3EE]" />
                  )}
                </span>
              ))}
            </div>

            {/* Detailed stage cards */}
            <div className="mt-4 space-y-3">
              {renderedProject.pipeline.map((step) => (
                <div
                  key={step.stage}
                  className="rounded-lg border border-[rgba(148,163,184,0.14)] bg-[#11161F] p-4"
                >
                  <div className="flex items-center gap-2 font-mono text-[11px] text-[#22D3EE]">
                    <Cpu className="h-3.5 w-3.5" />
                    <span>{step.stage}</span>
                  </div>
                  <h4 className="mt-1 text-sm font-semibold text-[#F3F4F6]">{step.title}</h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">{step.detail}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Key Engineering Safeguards & Highlights */}
          <section>
            <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#34D399]">
              <ShieldAlert className="h-3.5 w-3.5" />
              <h3>Key Engineering Safeguards &amp; Highlights</h3>
            </div>
            <ul className="mt-3 space-y-2.5">
              {renderedProject.safeguards.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 rounded-lg border border-[rgba(148,163,184,0.12)] bg-[#11161F]/70 p-3 text-xs leading-relaxed text-[#F3F4F6]/90"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#34D399]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Full Tech Stack */}
          <section>
            <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-[#94A3B8]">
              Tech Stack
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {renderedProject.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border border-[rgba(148,163,184,0.18)] bg-[#11161F] px-2.5 py-1 font-mono text-xs text-[#F3F4F6]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </section>
        </div>

        {/* Sticky Footer Links */}
        <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(148,163,184,0.14)] bg-[#0A0D12]/95 px-6 py-4 backdrop-blur-md">
          <span className="font-mono text-[11px] text-[#94A3B8]">
            Press{' '}
            <kbd className="rounded border border-[rgba(148,163,184,0.25)] px-1.5 py-0.5 text-[#F3F4F6]">
              Esc
            </kbd>{' '}
            to close
          </span>
          <div className="flex items-center gap-2.5">
            {renderedProject.links.github && (
              <a
                href={renderedProject.links.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-[rgba(148,163,184,0.2)] bg-[#11161F] px-3.5 py-2 font-mono text-xs font-medium text-[#F3F4F6] transition-colors hover:border-[#22D3EE]/45 hover:text-[#22D3EE]"
              >
                <Github className="h-3.5 w-3.5" />
                GitHub
              </a>
            )}
            {renderedProject.links.demo && (
              <a
                href={renderedProject.links.demo}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#22D3EE] px-3.5 py-2 font-mono text-xs font-semibold text-[#0A0D12] transition-colors hover:bg-[#38BDF8]"
              >
                Live Demo
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
