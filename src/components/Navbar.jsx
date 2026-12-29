import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Box, FileDown, Menu, Terminal, Volume2, VolumeX, X } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { scrollToHash } from '../utils/smoothScroll';
import { playMechanicalClick } from '../utils/clickAudio';

const NAV_LINKS = [
  { label: 'Projects', href: '#projects' },
  { label: 'Stack', href: '#stack' },
  { label: 'Education', href: '#education' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar({
  is3DEnabled,
  onToggle3D,
  isAudioEnabled,
  onToggleAudio,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('#projects');

  useEffect(() => {
    const sectionIds = ['projects', 'stack', 'education', 'contact'];
    const handleScroll = () => {
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
      if (atBottom) {
        setActiveSection('#contact');
        return;
      }

      const scrollPos = window.scrollY + 160;
      let current = '#projects';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY;
          if (top <= scrollPos) {
            current = `#${id}`;
          }
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070709]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Left: Monogram / name badge */}
        <a
          href="#top"
          onClick={(e) => scrollToHash(e, '#top')}
          className="group flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[#F3F4F6]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[#EF4444]/35 bg-[#101014] text-[#EF4444] transition-colors group-hover:border-[#EF4444]/70">
            <Terminal className="h-4 w-4" />
          </span>
          <span className="font-mono text-xs sm:text-sm">
            <span className="text-[#F3F4F6]">RAA</span>
            <span className="mx-1.5 text-[#94A3B8]">//</span>
            <span className="text-[#EF4444]">AI &amp; Full-Stack</span>
          </span>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => {
            const isActive = activeSection === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  setActiveSection(item.href);
                  scrollToHash(e, item.href);
                }}
                className={`relative py-1 text-sm font-medium transition-colors ${
                  isActive ? 'text-[#F3F4F6]' : 'text-[#94A3B8] hover:text-[#F3F4F6]'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#EF4444] to-[#FB7185]"
                  />
                )}
              </a>
            );
          })}
          <button
            type="button"
            onClick={() => {
              playMechanicalClick();
              onToggle3D();
            }}
            aria-pressed={is3DEnabled}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-mono text-[11px] font-medium transition-all ${
              is3DEnabled
                ? 'border-[#EF4444]/40 bg-[#EF4444]/10 text-[#F87171] hover:border-[#EF4444]/70'
                : 'border-white/15 bg-[#101014] text-[#94A3B8] hover:text-[#F3F4F6]'
            }`}
            title="Toggle interactive 3D Subsystem Rig"
          >
            <Box className="h-3.5 w-3.5" />
            <span>3D: {is3DEnabled ? 'ON' : 'OFF'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleAudio}
            aria-pressed={isAudioEnabled}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-mono text-[11px] font-medium transition-all ${
              isAudioEnabled
                ? 'border-[#EF4444]/40 bg-[#EF4444]/10 text-[#F87171] hover:border-[#EF4444]/70'
                : 'border-white/15 bg-[#101014] text-[#94A3B8] hover:text-[#F3F4F6]'
            }`}
            title="Toggle mechanical click audio"
          >
            {isAudioEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            <span>Audio: {isAudioEnabled ? 'ON' : 'OFF'}</span>
          </button>
          <a
            href={PROFILE.links.resumePdf}
            download="Raviteja_Adam_Resume.pdf"
            className="specular-sweep inline-flex items-center gap-1.5 rounded-md border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-1.5 font-mono text-xs font-medium text-[#F87171] transition-all hover:border-[#EF4444]/75 hover:bg-[#EF4444]/20"
          >
            <FileDown className="h-3.5 w-3.5" />
            Resume PDF
          </a>
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-md border border-[rgba(148,163,184,0.18)] bg-[#11161F] p-2 text-[#F3F4F6] transition-colors hover:border-[#22D3EE]/40 md:hidden"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[rgba(148,163,184,0.14)] bg-[#0A0D12]/95 px-4 pb-5 pt-3 backdrop-blur-md md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  setMobileOpen(false);
                  scrollToHash(e, item.href);
                }}
                className="rounded-md px-3 py-2.5 text-sm font-medium text-[#94A3B8] transition-colors hover:bg-[#11161F] hover:text-[#F3F4F6]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                playMechanicalClick();
                onToggle3D();
                setMobileOpen(false);
              }}
              aria-pressed={is3DEnabled}
              className="mt-1 inline-flex items-center justify-center gap-2 rounded-md border border-[rgba(148,163,184,0.2)] bg-[#11161F] px-3 py-2 font-mono text-xs font-medium text-[#F3F4F6]"
            >
              <Box className="h-3.5 w-3.5 text-[#22D3EE]" />
              <span>3D Rig: {is3DEnabled ? 'ON' : 'OFF'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleAudio();
                setMobileOpen(false);
              }}
              aria-pressed={isAudioEnabled}
              className="mt-1 inline-flex items-center justify-center gap-2 rounded-md border border-[rgba(148,163,184,0.2)] bg-[#11161F] px-3 py-2 font-mono text-xs font-medium text-[#F3F4F6]"
            >
              {isAudioEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[#22D3EE]" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[#94A3B8]" />
              )}
              <span>Audio: {isAudioEnabled ? 'ON' : 'OFF'}</span>
            </button>
            <a
              href={PROFILE.links.resumePdf}
              download="Raviteja_Adam_Resume.pdf"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-md border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-3 py-2.5 font-mono text-xs font-medium text-[#22D3EE]"
            >
              <FileDown className="h-4 w-4" />
              Resume PDF
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
