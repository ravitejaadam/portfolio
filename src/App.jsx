import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { Check } from 'lucide-react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ProjectsBento from './components/ProjectsBento';
import ProjectDrawer from './components/ProjectDrawer';
import TechStackFilter from './components/TechStackFilter';
import EducationAndCerts from './components/EducationAndCerts';
import Footer from './components/Footer';
import BackgroundFX from './components/BackgroundFX';
import ClickRippleFX from './components/ClickRippleFX';
import FocusSection from './components/FocusSection';
import { PROFILE } from './data/profile';
import { playBackgroundClick, setClickAudioEnabled } from './utils/clickAudio';

export default function App() {
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [hoveredSkill, setHoveredSkill] = useState(null);
  const [is3DEnabled, setIs3DEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimeoutRef = useRef(null);

  const { scrollY, scrollYProgress } = useScroll();
  const gridParallaxY = useTransform(scrollY, [0, 2000], [0, -120]);
  const scrollProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const cursorX = useMotionValue(-400);
  const cursorY = useMotionValue(-400);
  const smoothCursorX = useSpring(cursorX, { stiffness: 220, damping: 30 });
  const smoothCursorY = useSpring(cursorY, { stiffness: 220, damping: 30 });

  useEffect(() => {
    const handlePointerMove = (e) => {
      cursorX.set(e.clientX - 310);
      cursorY.set(e.clientY - 310);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [cursorX, cursorY]);

  const activeSkill = hoveredSkill || selectedSkill;

  const handleToggleAudio = useCallback(() => {
    setIsAudioEnabled((prev) => setClickAudioEnabled(!prev));
  }, []);

  const handleToggleSkill = useCallback((skill) => {
    setSelectedSkill((prev) => (prev === skill ? null : skill));
  }, []);

  const handleResetFilter = useCallback(() => {
    setSelectedSkill(null);
    setHoveredSkill(null);
  }, []);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = PROFILE.email;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    setCopied(true);
    if (copyTimeoutRef.current) {
      clearTimeout(copyTimeoutRef.current);
    }
    copyTimeoutRef.current = setTimeout(() => {
      setCopied(false);
    }, 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div
      onClick={(e) => {
        if (e.target.closest('button, a, input, [role="button"], aside, canvas')) return;
        playBackgroundClick();
      }}
      className="relative min-h-screen bg-[#070709] text-[#F3F4F6]"
    >
      {/* Top Scroll Progress Indicator */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: scrollProgress }}
          className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-[#EF4444] via-[#F87171] to-[#EF4444]"
        />

        {/* Ambient Hero Radial Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed left-1/2 top-0 z-0 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(239,68,68,0.18)_0%,rgba(244,63,94,0.06)_45%,transparent_72%)] blur-2xl"
        />

        {/* Cursor-Following Blueprint Spotlight Aura */}
        <motion.div
          aria-hidden="true"
          style={{ x: smoothCursorX, y: smoothCursorY }}
          className="pointer-events-none fixed left-0 top-0 z-0 hidden h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.20)_0%,rgba(244,63,94,0.07)_38%,transparent_68%)] md:block"
        />

        {/* Scroll-linked Parallax Blueprint Dot-Grid Layer */}
      <motion.div
        aria-hidden="true"
        style={{ y: gridParallaxY }}
        className="bg-blueprint-grid pointer-events-none fixed inset-0 -bottom-32 z-0 opacity-90"
      />

      {/* Dynamic Crimson Neural Mesh & Scanline Canvas */}
      <BackgroundFX />

      {/* Secondary Bottom-Right Ambient Crimson Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-32 -right-32 z-0 h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.14)_0%,transparent_70%)] blur-2xl"
      />

      {/* Cursor Click Shockwave Ripples */}
      <ClickRippleFX />

      <div className="relative z-10">
        <Navbar
          is3DEnabled={is3DEnabled}
          onToggle3D={() => setIs3DEnabled((prev) => !prev)}
          isAudioEnabled={isAudioEnabled}
          onToggleAudio={handleToggleAudio}
        />

        <main>
          <Hero
            onSelectProject={setSelectedProject}
            onCopyEmail={handleCopyEmail}
            copied={copied}
            is3DEnabled={is3DEnabled}
            zoomedProjectId={selectedProject?.id || null}
          />

          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="h-px bg-gradient-to-r from-transparent via-[rgba(148,163,184,0.18)] to-transparent" />
          </div>

          <FocusSection>
            <ProjectsBento
              activeSkill={activeSkill}
              isSkillLocked={Boolean(selectedSkill)}
              onClearSkill={handleResetFilter}
              onSelectProject={setSelectedProject}
            />
          </FocusSection>

          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="h-px bg-gradient-to-r from-transparent via-[rgba(148,163,184,0.18)] to-transparent" />
          </div>

          <FocusSection>
            <TechStackFilter
              selectedSkill={selectedSkill}
              hoveredSkill={hoveredSkill}
              onHoverSkill={setHoveredSkill}
              onToggleSkill={handleToggleSkill}
              onResetFilter={handleResetFilter}
            />
          </FocusSection>

          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="h-px bg-gradient-to-r from-transparent via-[rgba(148,163,184,0.18)] to-transparent" />
          </div>

          <FocusSection>
            <EducationAndCerts />
          </FocusSection>
        </main>

        <Footer onCopyEmail={handleCopyEmail} copied={copied} />
      </div>

      <ProjectDrawer project={selectedProject} onClose={() => setSelectedProject(null)} />

      {/* Toast Notification */}
      {copied && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg border border-[#34D399]/40 bg-[#11161F] px-4 py-2.5 font-mono text-xs text-[#F3F4F6] shadow-xl"
        >
          <Check className="h-4 w-4 text-[#34D399]" />
          <span>Copied to clipboard!</span>
        </div>
      )}
    </div>
  );
}
