'use client';

import { FC, ReactNode } from 'react';
import { motion } from 'framer-motion';

interface Props {
  children: ReactNode;
  className?: string;
  glowColor?: 'orange' | 'purple' | 'green' | 'blue';
  hover?: boolean;
  onClick?: () => void;
}

const glowColors = {
  orange: 'hover:shadow-orange-500/20 border-orange-500/20',
  purple: 'hover:shadow-purple-500/20 border-purple-500/20',
  green: 'hover:shadow-green-500/20 border-green-500/20',
  blue: 'hover:shadow-blue-500/20 border-blue-500/20',
};

export const GlassCard: FC<Props> = ({
  children,
  className = '',
  glowColor = 'orange',
  hover = true,
  onClick,
}) => {
  return (
    <motion.div
      whileHover={hover ? { y: -4, scale: 1.01 } : undefined}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      onClick={onClick}
      className={`
        relative overflow-hidden
        bg-gradient-to-br from-white/[0.08] to-white/[0.02]
        backdrop-blur-xl
        border border-white/10
        rounded-2xl
        shadow-xl
        ${hover ? `hover:shadow-2xl ${glowColors[glowColor]} hover:border-white/20 cursor-pointer` : ''}
        transition-all duration-300
        ${className}
      `}
    >
      {/* Inner glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent pointer-events-none" />

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
};
