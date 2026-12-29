import { useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Grip, Layers, Magnet, ShieldCheck, Sparkles, X } from 'lucide-react';
import { PROJECTS } from '../data/projects';
import { playMechanicalClick } from '../utils/clickAudio';
import ScrambleText from './ScrambleText';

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
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const smoothTiltX = useSpring(tiltX, { stiffness: 260, damping: 24 });
  const smoothTiltY = useSpring(tiltY, { stiffness: 260, damping: 24 });
  const isDraggingRef = useRef(false);

  const scatter = isScattered
    ? SCATTER_OFFSETS[idx % SCATTER_OFFSETS.length]
    : { x: 0, y: 0, rotate: 0 };

  useEffect(() => {
    const spring = { type: 'spring', stiffness: 320, damping: 26 };
    if (isScattered) {
      tiltX.set(0);
      tiltY.set(0);
      animate(x, scatter.x, spring);
      animate(y, scatter.y, spring);
    } else {
      animate(x, 0, spring);
      animate(y, 0, spring);
    }
  }, [isScattered, scatter.x, scatter.y, x, y, tiltX, tiltY]);

  const handleCardMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--mx', `${px}px`);
    e.currentTarget.style.setProperty('--my', `${py}px`);

    if (!isScattered) {
      const nx = (px / rect.width - 0.5) * 2;
      const ny = (py / rect.height - 0.5) * 2;
      tiltY.set(nx * 4.5);
      tiltX.set(-ny * 4.5);
    }
  };

  const handleCardMouseLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <motion.article
      style={{
        x,
        y,
        rotateX: isScattered ? 0 : smoothTiltX,
        rotateY: isScattered ? 0 : smoothTiltY,
        transformPerspective: 950,
      }}
      initial={{ opacity: 0, y: 22, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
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
        stiffness: 280,
        damping: 24,
        delay: idx * 0.05,
      }}
      whileHover={{ y: isScattered ? undefined : -4, zIndex: 40 }}
      whileDrag={{ scale: 1.02, rotate: 0, zIndex: 50 }}
      onMouseMove={handleCardMouseMove}
      onMouseLeave={handleCardMouseLeave}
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
          ? '!border-[#EF4444]/70 shadow-[0_0_28px_-4px_rgba(239,68,68,0.28)]'
          : ''
      }`}
    >
      <div className="relative z-10">
        {/* Corner Target Reticles on Hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -left-2 -top-2 h-3 w-3 border-l-2 border-t-2 border-[#EF4444]/0 transition-all duration-200 group-hover:border-[#EF4444]/80"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-2 -right-2 h-3 w-3 border-b-2 border-r-2 border-[#EF4444]/0 transition-all duration-200 group-hover:border-[#EF4444]/80"
        />
        {/* Top Row: Badge + Inspect Icon */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {project.layout === 'wide' && (
                <span className="specular-sweep rounded border border-[#34D399]/30 bg-[#34D399]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#34D399]">
                  Featured System
                </span>
              )}
              {project.telemetry && (
                <span className="font-mono text-[11px] text-[#94A3B8]">
                  {project.telemetry.metric}
                </span>
              )}
            </div>
            <h3 className="mt-2 text-xl font-bold tracking-tight text-[#F3F4F6] transition-colors group-hover:text-[#F87171]">
              {project.title}
            </h3>
            <p className="mt-0.5 text-sm font-medium text-[#94A3B8]">{project.subtitle}</p>
          </div>

          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/15 bg-[#070709]/70 text-[#94A3B8] transition-all group-hover:border-[#EF4444]/50 group-hover:text-[#F87171]">
            {isScattered ? (
              <Grip className="h-4 w-4 text-[#EF4444]" />
            ) : (
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            )}
          </span>
        </div>

        {/* Architecture Strip */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 rounded-lg border border-white/10 bg-[#070709]/80 px-3 py-2 font-mono text-[11px] text-[#EF4444]">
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
                    ? 'scale-105 border-[#EF4444]/75 bg-[#EF4444]/20 text-[#F87171] shadow-[0_0_12px_rgba(239,68,68,0.35)]'
                    : 'border-white/10 bg-[#070709]/70 text-[#94A3B8]'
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
          <span className="text-[#F87171] opacity-85 group-hover:opacity-100">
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
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#EF4444]">
            <Layers className="h-3.5 w-3.5" />
            <ScrambleText text="Selected Systems" />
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
                ? 'border-[#EF4444]/55 bg-[#EF4444]/15 text-[#F87171] shadow-[0_0_18px_-4px_rgba(239,68,68,0.35)]'
                : 'border-white/15 bg-[#101014] text-[#94A3B8] hover:border-[#EF4444]/45 hover:text-[#F3F4F6]'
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
