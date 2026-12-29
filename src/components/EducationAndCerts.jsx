import { motion } from 'framer-motion';
import { Award, GraduationCap, Languages } from 'lucide-react';
import { PROFILE } from '../data/profile';
import ScrambleText from './ScrambleText';

const CERT_ACCENTS = {
  cyan: 'border-[#22D3EE]/30 bg-[#22D3EE]/10 text-[#22D3EE]',
  emerald: 'border-[#34D399]/30 bg-[#34D399]/10 text-[#34D399]',
  amber: 'border-[#FBBF24]/30 bg-[#FBBF24]/10 text-[#FBBF24]',
};

export default function EducationAndCerts() {
  return (
    <section id="education" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Education Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#EF4444]">
            <GraduationCap className="h-4 w-4" />
            <ScrambleText text="Academic Foundation" />
          </div>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#F3F4F6] sm:text-3xl">
            Education
          </h2>

          <div className="relative mt-7 space-y-5 border-l border-[rgba(148,163,184,0.2)] pl-6">
            {PROFILE.education.map((edu) => (
              <div key={edu.degree} className="relative">
                {/* Timeline dot */}
                <span
                  className={`absolute -left-[29px] top-5 h-2.5 w-2.5 rounded-full border-2 border-[#070709] ${
                    edu.highlight ? 'bg-[#EF4444]' : 'bg-[#94A3B8]'
                  }`}
                />

                <div
                  onMouseMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
                    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
                  }}
                  className="precision-card spotlight-card rounded-xl p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#EF4444]">
                      {edu.period}
                    </span>
                    <span className="rounded border border-[rgba(148,163,184,0.18)] bg-[#0A0D12]/70 px-2 py-0.5 font-mono text-[11px] text-[#F3F4F6]">
                      {edu.score}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-[#F3F4F6]">{edu.degree}</h3>
                  <p className="mt-1 text-sm text-[#94A3B8]">{edu.institution}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right: Certifications & Languages */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#34D399]">
            <Award className="h-4 w-4" />
            <ScrambleText text="Verified Credentials" />
          </div>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#F3F4F6] sm:text-3xl">
            Certifications
          </h2>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {PROFILE.certifications.map((cert) => (
              <div
                key={cert.title}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
                  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
                }}
                className="precision-card spotlight-card flex flex-col justify-between rounded-xl p-5"
              >
                <div>
                  <span
                    className={`inline-block rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                      CERT_ACCENTS[cert.accent] || CERT_ACCENTS.cyan
                    }`}
                  >
                    {cert.badge}
                  </span>
                  <h3 className="mt-3 text-sm font-semibold leading-snug text-[#F3F4F6]">
                    {cert.title}
                  </h3>
                </div>
                <p className="mt-3 font-mono text-xs text-[#94A3B8]">{cert.issuer}</p>
              </div>
            ))}
          </div>

          {/* Languages strip */}
          <div className="precision-card mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl px-5 py-4">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#94A3B8]">
              <Languages className="h-4 w-4 text-[#EF4444]" />
              <span>Languages</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#F3F4F6]">
              {PROFILE.languages.map((lang, idx) => (
                <span key={lang} className="inline-flex items-center gap-2">
                  <span>{lang}</span>
                  {idx < PROFILE.languages.length - 1 && (
                    <span className="text-[#94A3B8]">·</span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
