import { Cpu, RotateCcw } from 'lucide-react';
import { SKILL_CATEGORIES } from '../data/skills';
import { playMechanicalClick } from '../utils/clickAudio';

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

  return (
    <section id="stack" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#22D3EE]">
            <Cpu className="h-3.5 w-3.5" />
            <span>Tech Stack in Action</span>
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
            className="inline-flex items-center gap-1.5 self-start rounded-md border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-3 py-1.5 font-mono text-xs font-medium text-[#22D3EE] transition-colors hover:bg-[#22D3EE]/20 sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filter ({selectedSkill})
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {SKILL_CATEGORIES.map((category) => (
          <div key={category.id} className="precision-card rounded-xl p-5">
            <div className="mb-4 flex items-center gap-2.5 border-b border-[rgba(148,163,184,0.12)] pb-3">
              <span
                className={`h-2 w-2 rounded-full ${ACCENT_DOT[category.accent] || 'bg-[#22D3EE]'}`}
              />
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#F3F4F6]">
                {category.label}
              </h3>
            </div>

            <div className="flex flex-wrap gap-2">
              {category.skills.map((skill) => {
                const isSelected = selectedSkill === skill;
                const isActive = activeSkill === skill;

                return (
                  <button
                    key={skill}
                    type="button"
                    onMouseEnter={() => onHoverSkill(skill)}
                    onMouseLeave={() => onHoverSkill(null)}
                    onFocus={() => onHoverSkill(skill)}
                    onBlur={() => onHoverSkill(null)}
                    onClick={() => {
                      playMechanicalClick();
                      onToggleSkill(skill);
                    }}
                    aria-pressed={isSelected}
                    className={`rounded-md border px-2.5 py-1.5 font-mono text-xs transition-all ${
                      isSelected
                        ? 'border-[#22D3EE] bg-[#22D3EE]/15 text-[#22D3EE] shadow-[0_0_16px_-4px_rgba(34,211,238,0.35)]'
                        : isActive
                          ? 'border-[#22D3EE]/50 bg-[#22D3EE]/10 text-[#F3F4F6]'
                          : 'border-[rgba(148,163,184,0.16)] bg-[#0A0D12]/65 text-[#94A3B8] hover:border-[rgba(148,163,184,0.35)] hover:text-[#F3F4F6]'
                    }`}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
