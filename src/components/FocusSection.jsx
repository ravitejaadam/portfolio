import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

export default function FocusSection({ children, className = '' }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const scale = useTransform(scrollYProgress, [0, 0.25, 0.75, 1], [0.975, 1, 1, 0.985]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.82, 1], [0.78, 1, 1, 0.85]);

  return (
    <motion.div ref={ref} style={{ scale, opacity }} className={className}>
      {children}
    </motion.div>
  );
}
