import { useState } from 'react';
import { motion } from 'framer-motion';
import { Cpu, RotateCcw } from 'lucide-react';
import { SKILL_CATEGORIES } from '../data/skills';
import { playMechanicalClick } from '../utils/clickAudio';
import ScrambleText from './ScrambleText';

const ACCENT_DOT = {
  cyan: 'bg-[#22D3EE]',
  emerald: 'bg-[#34D399]',
  amber: 'bg-[#FBBF24]',
};

export default function TechStackFilter({
  selectedSkill,
  hoveredSkill,
  onHoverSkill,
  onToggleSkill,
  onResetFilter,
}) {
  const activeSkill = hoveredSkill || selectedSkill;
  const [wave, setWave] = useState({ categoryId: null, index: -1, seq: 0 });

  return (
    <section id="stack" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#EF4444]">
            <Cpu className="h-3.5 w-3.5" />
            <ScrambleText text="Tech Stack in Action" />
          </div>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#F3F4F6] sm:text-3xl">
            Capabilities &amp; Tooling
          </h2>
          <p className="mt-1.5 text-sm text-[#94A3B8]">
            Hover or click any skill to highlight the project systems built with it.
          </p>
        </div>

        {selectedSkill && (
          <button
            type="button"
            onClick={() => {
              playMechanicalClick();
              onResetFilter();
            }}
            className="inline-flex items-center gap-1.5 self-start rounded-md border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-1.5 font-mono text-xs font-medium text-[#F87171] transition-colors hover:bg-[#EF4444]/20 sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filter ({selectedSkill})
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {SKILL_CATEGORIES.map((category, idx) => (
          <motion.div
            key={category.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
              e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
            }}
            className="precision-card spotlight-card rounded-xl p-5"
          >
            <div className="relative z-10 mb-4 flex items-center gap-2.5 border-b border-[rgba(148,163,184,0.12)] pb-3">
              <span
                className={`h-2 w-2 rounded-full ${ACCENT_DOT[category.accent] || 'bg-[#22D3EE]'}`}
              />
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#F3F4F6]">
                {category.label}
              </h3>
            </div>

            <div className="relative z-10 flex flex-wrap gap-2">
              {category.skills.map((skill, skillIdx) => {
                const isSelected = selectedSkill === skill;
                const isActive = activeSkill === skill;
                const inWave = wave.categoryId === category.id && wave.seq > 0;
                const distance = inWave ? Math.abs(skillIdx - wave.index) : 0;

                return (
                  <motion.button
                    key={`${skill}-${inWave ? wave.seq : 0}`}
                    type="button"
                    initial={inWave ? { scale: 1 } : false}
                    animate={
                      inWave
                        ? {
                            scale: distance === 0 ? [1, 1.12, 1] : [1, 1.06, 1],
                            transition: {
                              duration: 0.32,
                              delay: Math.min(distance * 0.035, 0.2),
                              ease: 'easeOut',
                            },
                          }
                        : { scale: 1 }
                    }
                    onMouseEnter={() => onHoverSkill(skill)}
                    onMouseLeave={() => onHoverSkill(null)}
                    onFocus={() => onHoverSkill(skill)}
                    onBlur={() => onHoverSkill(null)}
                    onClick={() => {
                      playMechanicalClick();
                      setWave((prev) => ({
                        categoryId: category.id,
                        index: skillIdx,
                        seq: prev.seq + 1,
                      }));
                      onToggleSkill(skill);
                    }}
                    aria-pressed={isSelected}
                    className={`relative rounded-md border px-2.5 py-1.5 font-mono text-xs transition-colors ${
                      isSelected
                        ? 'border-[#EF4444] bg-[#EF4444]/15 text-[#F87171] shadow-[0_0_16px_-4px_rgba(239,68,68,0.4)]'
                        : isActive
                          ? 'border-[#EF4444]/55 bg-[#EF4444]/10 text-[#F3F4F6]'
                          : 'border-white/10 bg-[#070709]/70 text-[#94A3B8] hover:border-white/25 hover:text-[#F3F4F6]'
                    }`}
                  >
                    {skill}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
