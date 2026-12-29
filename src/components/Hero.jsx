import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Check, Copy, FileDown, Activity } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { PROJECTS } from '../data/projects';
import { scrollToHash } from '../utils/smoothScroll';
import { playMechanicalClick } from '../utils/clickAudio';
import MagneticButton from './MagneticButton';
import SubsystemRig3D from './SubsystemRig3D';
import ScrambleText from './ScrambleText';

const TONE_STYLES = {
  emerald: {
    dot: 'bg-[#34D399]',
    ping: 'bg-[#34D399]/60',
    badge: 'border-[#34D399]/25 bg-[#34D399]/10 text-[#34D399]',
  },
  cyan: {
    dot: 'bg-[#22D3EE]',
    ping: 'bg-[#22D3EE]/60',
    badge: 'border-[#22D3EE]/25 bg-[#22D3EE]/10 text-[#22D3EE]',
  },
  amber: {
    dot: 'bg-[#FBBF24]',
    ping: 'bg-[#FBBF24]/60',
    badge: 'border-[#FBBF24]/25 bg-[#FBBF24]/10 text-[#FBBF24]',
  },
};

export default function Hero({
  onSelectProject,
  onCopyEmail,
  copied,
  is3DEnabled,
  zoomedProjectId,
}) {
  const telemetryProjects = PROJECTS.filter((p) => p.telemetry !== null);

  return (
    <section
      id="top"
      className="relative mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-20 lg:px-8"
    >
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Column */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          {/* Status Pill */}
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#101014]/90 px-3.5 py-1.5 font-mono text-xs text-[#94A3B8]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#EF4444] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#EF4444]" />
            </span>
            <span>
              {PROFILE.location} · <span className="text-[#F3F4F6]">{PROFILE.availability}</span>
            </span>
          </div>

          {/* Name & Headline */}
          <p className="mt-5 font-mono text-xs uppercase tracking-widest text-[#EF4444]">
            <ScrambleText text={PROFILE.name} />
          </p>
          <h1 className="mt-2.5 text-3xl font-bold leading-[1.12] tracking-tight text-[#F3F4F6] sm:text-5xl">
            {PROFILE.headline}
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#94A3B8] sm:text-lg">
            {PROFILE.subtext}
          </p>

          {/* Magnetic Primary CTAs */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <MagneticButton
              as="a"
              href="#projects"
              onClick={(e) => {
                playMechanicalClick();
                scrollToHash(e, '#projects');
              }}
              className="specular-sweep inline-flex items-center gap-2 rounded-md bg-[#EF4444] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#DC2626] focus:outline-none focus:ring-2 focus:ring-[#EF4444]/50"
            >
              Explore Projects
              <ArrowDownRight className="h-4 w-4" />
            </MagneticButton>

            <MagneticButton
              as="button"
              type="button"
              onClick={() => {
                playMechanicalClick();
                onCopyEmail();
              }}
              className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-[#101014] px-4 py-2.5 font-mono text-xs font-medium text-[#F3F4F6] transition-colors hover:border-[#EF4444]/50 hover:text-[#F87171]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#34D399]" />
                  <span className="text-[#34D399]">Email Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#94A3B8]" />
                  <span>Copy Email</span>
                </>
              )}
            </MagneticButton>

            <MagneticButton
              as="a"
              href={PROFILE.links.resumePdf}
              download="Raviteja_Adam_Resume.pdf"
              onClick={() => playMechanicalClick()}
              className="inline-flex items-center gap-2 rounded-md border border-[rgba(148,163,184,0.2)] bg-transparent px-4 py-2.5 font-mono text-xs font-medium text-[#94A3B8] transition-colors hover:border-[rgba(148,163,184,0.4)] hover:text-[#F3F4F6]"
            >
              <FileDown className="h-3.5 w-3.5" />
              Download Resume
            </MagneticButton>
          </div>
        </motion.div>

        {/* Right Column: 3D Subsystem Rig or Compact Systems Overview Fallback */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          {is3DEnabled ? (
            <SubsystemRig3D
              onSelectProject={onSelectProject}
              zoomedProjectId={zoomedProjectId}
            />
          ) : (
            <div className="precision-card relative overflow-hidden rounded-xl p-5 shadow-2xl">
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#22D3EE]/50 to-transparent" />

              <div className="flex items-center justify-between border-b border-[rgba(148,163,184,0.12)] pb-3.5">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#22D3EE]" />
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#F3F4F6]">
                    Systems Overview
                  </span>
                </div>
                <span className="rounded border border-[#34D399]/30 bg-[#34D399]/10 px-2 py-0.5 font-mono text-[10px] font-medium text-[#34D399]">
                  3 NOMINAL
                </span>
              </div>

              <div className="mt-4 space-y-2.5">
                {telemetryProjects.map((project) => {
                  const { telemetry } = project;
                  const tone = TONE_STYLES[telemetry.tone] || TONE_STYLES.cyan;

                  return (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => {
                        playMechanicalClick();
                        onSelectProject(project);
                      }}
                      className="group flex w-full items-center justify-between gap-3 rounded-lg border border-[rgba(148,163,184,0.12)] bg-[#0A0D12]/70 px-3.5 py-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#22D3EE]/40 hover:bg-[#0A0D12] active:scale-[0.99]"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2.5">
                          <span className="relative flex h-2 w-2 shrink-0">
                            <span
                              className={`absolute inline-flex h-full w-full animate-ping rounded-full ${tone.ping}`}
                            />
                            <span
                              className={`relative inline-flex h-2 w-2 rounded-full ${tone.dot}`}
                            />
                          </span>
                          <span className="font-mono text-xs font-semibold text-[#F3F4F6] group-hover:text-[#22D3EE]">
                            {telemetry.name}
                          </span>
                        </div>
                        <p className="mt-1 truncate pl-4 font-mono text-[11px] text-[#94A3B8]">
                          {telemetry.statusText}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <span
                          className={`hidden rounded border px-2 py-0.5 font-mono text-[10px] sm:inline-block ${tone.badge}`}
                        >
                          {telemetry.metric}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#94A3B8] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#22D3EE]" />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[rgba(148,163,184,0.1)] pt-3 font-mono text-[11px] text-[#94A3B8]">
                <span>Click any subsystem to inspect architecture</span>
                <span className="text-[#22D3EE]">v2027.1</span>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
