import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig, motion, useScroll, useTransform } from 'framer-motion';
import { Check } from 'lucide-react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ProjectsBento from './components/ProjectsBento';
import ProjectDrawer from './components/ProjectDrawer';
import TechStackFilter from './components/TechStackFilter';
import EducationAndCerts from './components/EducationAndCerts';
import Footer from './components/Footer';
import { PROFILE } from './data/profile';
import { setClickAudioEnabled } from './utils/clickAudio';

export default function App() {
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [hoveredSkill, setHoveredSkill] = useState(null);
  const [is3DEnabled, setIs3DEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimeoutRef = useRef(null);

  const { scrollY } = useScroll();
  const gridParallaxY = useTransform(scrollY, [0, 2000], [0, -120]);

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
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#0A0D12] text-[#F3F4F6]">
      {/* Scroll-linked Parallax Blueprint Dot-Grid Layer */}
      <motion.div
        aria-hidden="true"
        style={{ y: gridParallaxY }}
        className="bg-blueprint-grid pointer-events-none fixed inset-0 -bottom-32 z-0 opacity-90"
      />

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

          <ProjectsBento
            activeSkill={activeSkill}
            isSkillLocked={Boolean(selectedSkill)}
            onClearSkill={handleResetFilter}
            onSelectProject={setSelectedProject}
          />

          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="h-px bg-gradient-to-r from-transparent via-[rgba(148,163,184,0.18)] to-transparent" />
          </div>

          <TechStackFilter
            selectedSkill={selectedSkill}
            hoveredSkill={hoveredSkill}
            onHoverSkill={setHoveredSkill}
            onToggleSkill={handleToggleSkill}
            onResetFilter={handleResetFilter}
          />

          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="h-px bg-gradient-to-r from-transparent via-[rgba(148,163,184,0.18)] to-transparent" />
          </div>

          <EducationAndCerts />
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
    </MotionConfig>
  );
}
