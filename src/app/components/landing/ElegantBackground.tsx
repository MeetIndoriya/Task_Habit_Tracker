import { useState, useEffect } from "react";
import { motion } from "motion/react";

export function ElegantBackground() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768 || window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Multi-layered gradient backgrounds */}
      <div className={`absolute inset-0 bg-gradient-to-br from-indigo-500/[0.08] via-transparent to-rose-500/[0.08] ${isMobile ? '' : 'blur-3xl'}`} />
      <div className={`absolute inset-0 bg-gradient-to-tr from-violet-500/[0.04] via-transparent to-cyan-500/[0.04] ${isMobile ? '' : 'blur-3xl'}`} />

      {/* Primary glow - Habit Tracking */}
      <motion.div
        className="absolute w-96 h-96 rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)",
          top: "10%",
          left: "10%",
          filter: isMobile ? 'none' : "blur(80px)",
        }}
        animate={isMobile ? false : {
          scale: [1, 1.2, 1],
          opacity: [0.5, 0.8, 0.5],
        }}
        transition={{
          duration: 10,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
        }}
      />

      {/* Secondary glow - Progress Analytics */}
      <motion.div
        className="absolute w-80 h-80 rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(6,182,212,0.1) 0%, transparent 70%)",
          bottom: "15%",
          right: "10%",
          filter: isMobile ? 'none' : "blur(80px)",
        }}
        animate={isMobile ? false : {
          scale: [1, 1.15, 1],
          opacity: [0.4, 0.7, 0.4],
        }}
        transition={{
          duration: 12,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
          delay: 1,
        }}
      />

      {/* Tertiary glow - Streaks & Motivation */}
      <motion.div
        className="absolute w-72 h-72 rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(249,115,22,0.08) 0%, transparent 70%)",
          top: "50%",
          right: "5%",
          filter: isMobile ? 'none' : "blur(80px)",
        }}
        animate={isMobile ? false : {
          scale: [1, 1.1, 1],
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 14,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
          delay: 2,
        }}
      />

      {/* Accent glow - Goal Achievement */}
      <motion.div
        className="absolute w-64 h-64 rounded-full"
        style={{
          background: "radial-gradient(circle, var(--accent-glow) 0%, transparent 70%)",
          bottom: "25%",
          left: "15%",
          filter: isMobile ? 'none' : "blur(70px)",
        }}
        animate={isMobile ? false : {
          scale: [1, 1.18, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 11,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
          delay: 0.5,
        }}
      />
    </div>
  );
}
