import { ArrowRight, ArrowUpRight, Layers, ShieldCheck, X } from 'lucide-react';
import { PROJECTS } from '../data/projects';

const GRID_SPAN_BY_ID = {
  futurevital: 'lg:col-span-8',
  vayu: 'lg:col-span-4',
  vectrasql: 'lg:col-span-7',
  'turmeric-cnn': 'lg:col-span-5',
};

function projectMatchesSkill(project, skill) {
  if (!skill) return true;
  const normalized = skill.toLowerCase();
  return (
    project.skillTags.some((tag) => tag.toLowerCase() === normalized) ||
    project.stack.some((tag) => tag.toLowerCase() === normalized)
  );
}

export default function ProjectsBento({
  activeSkill,
  isSkillLocked,
  onClearSkill,
  onSelectProject,
}) {
  return (
    <section id="projects" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      {/* Section Header */}
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#22D3EE]">
            <Layers className="h-3.5 w-3.5" />
            <span>Selected Systems</span>
          </div>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#F3F4F6] sm:text-3xl">
            Engineered Projects
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {activeSkill ? (
            <div className="flex items-center gap-2 rounded-md border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-3 py-1.5 font-mono text-xs text-[#22D3EE]">
              <span>
                Filtering by: <strong className="font-semibold">{activeSkill}</strong>
              </span>
              {isSkillLocked && (
                <button
                  type="button"
                  onClick={onClearSkill}
                  className="ml-1 inline-flex items-center gap-1 rounded bg-[#0A0D12]/60 px-1.5 py-0.5 text-[11px] text-[#F3F4F6] transition-colors hover:text-[#22D3EE]"
                  aria-label="Reset skill filter"
                >
                  <X className="h-3 w-3" />
                  Reset
                </button>
              )}
            </div>
          ) : (
            <p className="font-mono text-xs text-[#94A3B8]">
              Select any card to inspect architecture &amp; safeguards
            </p>
          )}
        </div>
      </div>

      {/* Asymmetric Bento Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {PROJECTS.map((project) => {
          const isMatch = projectMatchesSkill(project, activeSkill);
          const isDimmed = Boolean(activeSkill) && !isMatch;
          const isHighlighted = Boolean(activeSkill) && isMatch;
          const spanClass = GRID_SPAN_BY_ID[project.id] || 'lg:col-span-6';

          return (
            <article
              key={project.id}
              onClick={() => onSelectProject(project)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectProject(project);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`Inspect ${project.title} architecture details`}
              className={`precision-card group relative flex cursor-pointer flex-col justify-between rounded-xl p-6 focus:outline-none focus:ring-2 focus:ring-[#22D3EE]/50 ${spanClass} ${
                isDimmed ? 'opacity-35' : 'opacity-100'
              } ${
                isHighlighted
                  ? '!border-[#22D3EE]/60 shadow-[0_0_28px_-4px_rgba(34,211,238,0.22)]'
                  : ''
              }`}
            >
              <div>
                {/* Top Row: Badge + Inspect Icon */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      {project.layout === 'wide' && (
                        <span className="rounded border border-[#34D399]/30 bg-[#34D399]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#34D399]">
                          Featured System
                        </span>
                      )}
                      {project.telemetry && (
                        <span className="font-mono text-[11px] text-[#94A3B8]">
                          {project.telemetry.metric}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 text-xl font-bold tracking-tight text-[#F3F4F6] transition-colors group-hover:text-[#22D3EE]">
                      {project.title}
                    </h3>
                    <p className="mt-0.5 text-sm font-medium text-[#94A3B8]">{project.subtitle}</p>
                  </div>

                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[rgba(148,163,184,0.16)] bg-[#0A0D12]/60 text-[#94A3B8] transition-all group-hover:border-[#22D3EE]/40 group-hover:text-[#22D3EE]">
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </div>

                {/* Architecture Strip */}
                <div className="mt-4 flex flex-wrap items-center gap-1.5 rounded-lg border border-[rgba(148,163,184,0.12)] bg-[#0A0D12]/70 px-3 py-2 font-mono text-[11px] text-[#22D3EE]">
                  {project.architectureStrip.map((node, idx) => (
                    <span key={node} className="inline-flex items-center gap-1.5">
                      <span className="text-[#F3F4F6]">{node}</span>
                      {idx < project.architectureStrip.length - 1 && (
                        <ArrowRight className="h-3 w-3 text-[#94A3B8]" />
                      )}
                    </span>
                  ))}
                </div>

                {/* Summary */}
                <p className="mt-4 text-sm leading-relaxed text-[#94A3B8]">{project.summary}</p>
              </div>

              {/* Footer: Stack tags + Safeguard hint */}
              <div className="mt-6 border-t border-[rgba(148,163,184,0.1)] pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => {
                    const isTechActive =
                      activeSkill && tech.toLowerCase() === activeSkill.toLowerCase();
                    return (
                      <span
                        key={tech}
                        className={`rounded border px-2 py-0.5 font-mono text-[11px] transition-colors ${
                          isTechActive
                            ? 'border-[#22D3EE]/60 bg-[#22D3EE]/15 text-[#22D3EE]'
                            : 'border-[rgba(148,163,184,0.16)] bg-[#0A0D12]/60 text-[#94A3B8]'
                        }`}
                      >
                        {tech}
                      </span>
                    );
                  })}
                </div>

                <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-[#94A3B8]">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#34D399]" />
                    {project.safeguards.length} engineering safeguards
                  </span>
                  <span className="text-[#22D3EE] opacity-80 group-hover:opacity-100">
                    Open spec →
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
