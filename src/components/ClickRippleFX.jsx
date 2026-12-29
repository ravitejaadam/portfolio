import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export default function ClickRippleFX() {
  const [ripples, setRipples] = useState([]);

  useEffect(() => {
    const handlePointerDown = (e) => {
      const id = `${Date.now()}-${Math.random()}`;
      setRipples((prev) => [...prev.slice(-6), { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 480);
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <AnimatePresence>
        {ripples.map((ripple) => (
          <motion.span
            key={ripple.id}
            initial={{ scale: 0.15, opacity: 0.85 }}
            animate={{ scale: 2.1, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.44, ease: [0.16, 1, 0.3, 1] }}
            style={{
              left: ripple.x - 24,
              top: ripple.y - 24,
            }}
            className="absolute h-12 w-12 rounded-full border border-[#EF4444]/80 shadow-[0_0_16px_rgba(239,68,68,0.45)]"
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
