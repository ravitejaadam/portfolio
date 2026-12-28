import { Check, Copy, Github, Linkedin, Mail, Phone } from 'lucide-react';
import { PROFILE } from '../data/profile';

export default function Footer({ onCopyEmail, copied }) {
  return (
    <footer
      id="contact"
      className="border-t border-[rgba(148,163,184,0.14)] bg-[#0A0D12]/90 py-14 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="precision-card rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-[#22D3EE]">
                Get in Touch
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#F3F4F6] sm:text-3xl">
                Let&apos;s build reliable AI &amp; backend systems.
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[#94A3B8]">
                Open to AI Engineering, Backend, and ML Systems internships or full-time roles.
                Reach out directly via email or phone.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* One-click Copy Email */}
              <button
                type="button"
                onClick={onCopyEmail}
                className="inline-flex items-center gap-2 rounded-md bg-[#22D3EE] px-4 py-2.5 font-mono text-xs font-semibold text-[#0A0D12] transition-all hover:bg-[#38BDF8]"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Mail className="h-4 w-4" />
                    <span>{PROFILE.email}</span>
                    <Copy className="h-3.5 w-3.5 opacity-75" />
                  </>
                )}
              </button>

              {/* Phone */}
              <a
                href={`tel:${PROFILE.phone}`}
                className="inline-flex items-center gap-2 rounded-md border border-[rgba(148,163,184,0.2)] bg-[#0A0D12]/80 px-3.5 py-2.5 font-mono text-xs text-[#F3F4F6] transition-colors hover:border-[#22D3EE]/45 hover:text-[#22D3EE]"
              >
                <Phone className="h-3.5 w-3.5 text-[#34D399]" />
                {PROFILE.phone}
              </a>

              {/* GitHub */}
              <a
                href={PROFILE.links.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-[rgba(148,163,184,0.2)] bg-[#0A0D12]/80 px-3.5 py-2.5 font-mono text-xs text-[#F3F4F6] transition-colors hover:border-[#22D3EE]/45 hover:text-[#22D3EE]"
                aria-label="GitHub profile"
              >
                <Github className="h-3.5 w-3.5" />
                GitHub
              </a>

              {/* LinkedIn */}
              <a
                href={PROFILE.links.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-[rgba(148,163,184,0.2)] bg-[#0A0D12]/80 px-3.5 py-2.5 font-mono text-xs text-[#F3F4F6] transition-colors hover:border-[#22D3EE]/45 hover:text-[#22D3EE]"
                aria-label="LinkedIn profile"
              >
                <Linkedin className="h-3.5 w-3.5" />
                LinkedIn
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 font-mono text-xs text-[#94A3B8] sm:flex-row">
          <span>
            © {new Date().getFullYear()} {PROFILE.name}
          </span>
          <span>{PROFILE.shortHandle} · Precision Engineering Portfolio</span>
        </div>
      </div>
    </footer>
  );
}
