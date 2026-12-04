import React from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface TransitionSystemProps {
  active: boolean;
  label: string;
  accentHex: string;
}

export const TransitionSystem: React.FC<TransitionSystemProps> = ({
  active,
  label,
  accentHex,
}) => {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
        >
          {/* Optical Portal Corridor Flash */}
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(circle at center, transparent 38%, ${accentHex}26 85%, #03030A 100%)`,
            }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.28 }}
            className="relative px-6 py-3 rounded-xl bg-[#060510]/90 border border-white/15 text-center shadow-2xl"
          >
            <div className="text-[11px] font-mono tracking-[0.26em] uppercase" style={{ color: accentHex }}>
              Traversing Corridor
            </div>
            <div className="text-base font-bold text-white tracking-wide mt-0.5">{label}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
