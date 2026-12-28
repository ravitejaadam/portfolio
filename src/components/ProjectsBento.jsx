import { useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Grip, Layers, Magnet, ShieldCheck, Sparkles, X } from 'lucide-react';
import { PROJECTS } from '../data/projects';
import { playMechanicalClick } from '../utils/clickAudio';

const SCATTER_OFFSETS = [
  { x: -10, y: -8, rotate: -1.4 },
  { x: 12, y: 10, rotate: 1.3 },
  { x: -8, y: 12, rotate: 1.1 },
  { x: 10, y: -10, rotate: -1.2 },
];

function projectMatchesSkill(project, skill) {
  if (!skill) return true;
  const normalized = skill.toLowerCase();
  return (
    project.skillTags.some((tag) => tag.toLowerCase() === normalized) ||
    project.stack.some((tag) => tag.toLowerCase() === normalized)
  );
}

function ProjectCard({
  project,
  idx,
  isScattered,
  reducedMotion,
  gridRef,
  activeSkill,
  isDimmed,
  isHighlighted,
  onSelectProject,
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const isDraggingRef = useRef(false);

  const scatter = isScattered
    ? SCATTER_OFFSETS[idx % SCATTER_OFFSETS.length]
    : { x: 0, y: 0, rotate: 0 };

  useEffect(() => {
    const spring = { type: 'spring', stiffness: 320, damping: 26 };
    if (isScattered) {
      animate(x, scatter.x, spring);
      animate(y, scatter.y, spring);
    } else {
      animate(x, 0, spring);
      animate(y, 0, spring);
    }
  }, [isScattered, scatter.x, scatter.y, x, y]);

  const handleCardMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <motion.article
      style={{ x, y }}
      drag={isScattered}
      dragConstraints={gridRef}
      dragElastic={0.08}
      dragMomentum={false}
      onDragStart={() => {
        isDraggingRef.current = true;
      }}
      onDragEnd={() => {
        setTimeout(() => {
          isDraggingRef.current = false;
        }, 60);
      }}
      animate={{
        rotate: isScattered ? scatter.rotate : 0,
        zIndex: isScattered ? 20 : 1,
      }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 26,
      }}
      whileHover={{ zIndex: 40 }}
      whileDrag={{ scale: 1.02, rotate: 0, zIndex: 50 }}
      onMouseMove={handleCardMouseMove}
      onClick={() => {
        if (isDraggingRef.current) return;
        playMechanicalClick();
        onSelectProject(project);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          playMechanicalClick();
          onSelectProject(project);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Inspect ${project.title} architecture details`}
      className={`precision-card spotlight-card group relative flex h-full flex-col justify-between rounded-xl p-6 focus:outline-none focus:ring-2 focus:ring-[#22D3EE]/50 ${
        isScattered ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
      } ${isDimmed ? 'opacity-35' : 'opacity-100'} ${
        isHighlighted
          ? '!border-[#22D3EE]/60 shadow-[0_0_28px_-4px_rgba(34,211,238,0.22)]'
          : ''
      }`}
    >
      <div className="relative z-10">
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
            {isScattered ? (
              <Grip className="h-4 w-4 text-[#22D3EE]" />
            ) : (
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            )}
          </span>
        </div>

        {/* Architecture Strip */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 rounded-lg border border-[rgba(148,163,184,0.12)] bg-[#0A0D12]/70 px-3 py-2 font-mono text-[11px] text-[#22D3EE]">
          {project.architectureStrip.map((node, nodeIdx) => (
            <span key={node} className="inline-flex items-center gap-1.5">
              <span className="text-[#F3F4F6]">{node}</span>
              {nodeIdx < project.architectureStrip.length - 1 && (
                <ArrowRight className="h-3 w-3 text-[#94A3B8]" />
              )}
            </span>
          ))}
        </div>

        {/* Summary */}
        <p className="mt-4 text-sm leading-relaxed text-[#94A3B8]">{project.summary}</p>
      </div>

      {/* Footer: Stack tags + Safeguard hint */}
      <div className="relative z-10 mt-6 border-t border-[rgba(148,163,184,0.1)] pt-4">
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
            Open spec &amp; lab →
          </span>
        </div>
      </div>
    </motion.article>
  );
}

export default function ProjectsBento({
  activeSkill,
  isSkillLocked,
  onClearSkill,
  onSelectProject,
}) {
  const [isScattered, setIsScattered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const gridRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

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
          {/* Physics: Scatter / Dock Toggle */}
          <button
            type="button"
            onClick={() => {
              playMechanicalClick();
              setIsScattered((prev) => !prev);
            }}
            aria-pressed={isScattered}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-xs font-medium transition-all ${
              isScattered
                ? 'border-[#22D3EE]/50 bg-[#22D3EE]/15 text-[#22D3EE] shadow-[0_0_18px_-4px_rgba(34,211,238,0.3)]'
                : 'border-[rgba(148,163,184,0.2)] bg-[#11161F] text-[#94A3B8] hover:border-[#22D3EE]/40 hover:text-[#F3F4F6]'
            }`}
          >
            {isScattered ? (
              <>
                <Magnet className="h-3.5 w-3.5" />
                <span>Physics: Dock Grid</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>Physics: Scatter Grid</span>
              </>
            )}
          </button>

          {activeSkill ? (
            <div className="flex items-center gap-2 rounded-md border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-3 py-1.5 font-mono text-xs text-[#22D3EE]">
              <span>
                Filtering by: <strong className="font-semibold">{activeSkill}</strong>
              </span>
              {isSkillLocked && (
                <button
                  type="button"
                  onClick={() => {
                    playMechanicalClick();
                    onClearSkill();
                  }}
                  className="ml-1 inline-flex items-center gap-1 rounded bg-[#0A0D12]/60 px-1.5 py-0.5 text-[11px] text-[#F3F4F6] transition-colors hover:text-[#22D3EE]"
                  aria-label="Reset skill filter"
                >
                  <X className="h-3 w-3" />
                  Reset
                </button>
              )}
            </div>
          ) : (
            <p className="hidden font-mono text-xs text-[#94A3B8] md:block">
              {isScattered
                ? 'Drag cards freely · Click Dock Grid to snap back'
                : 'Select any card to inspect architecture & Mini-Labs'}
            </p>
          )}
        </div>
      </div>

      {/* Even 2-Column Project Grid */}
      <div ref={gridRef} className="relative grid grid-cols-1 gap-5 md:grid-cols-2">
        {PROJECTS.map((project, idx) => {
          const isMatch = projectMatchesSkill(project, activeSkill);
          const isDimmed = Boolean(activeSkill) && !isMatch;
          const isHighlighted = Boolean(activeSkill) && isMatch;

          return (
            <ProjectCard
              key={project.id}
              project={project}
              idx={idx}
              isScattered={isScattered}
              reducedMotion={reducedMotion}
              gridRef={gridRef}
              activeSkill={activeSkill}
              isDimmed={isDimmed}
              isHighlighted={isHighlighted}
              onSelectProject={onSelectProject}
            />
          );
        })}
      </div>
    </section>
  );
}
