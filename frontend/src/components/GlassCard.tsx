import type { ReactNode } from "react";
import { motion } from "framer-motion";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  animate?: boolean;
  delay?: number;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  style?: React.CSSProperties;
}

export default function GlassCard({
  children,
  className = "",
  animate = true,
  delay = 0,
  onClick,
  style,
}: GlassCardProps) {
  const cls = `glass rounded-2xl p-5 ${className}`;

  return (
    <motion.div
      initial={animate ? { opacity: 0, y: 12 } : false}
      animate={animate ? { opacity: 1, y: 0 } : undefined}
      transition={animate ? { duration: 0.35, delay } : undefined}
      className={cls}
      onClick={onClick}
      style={style}
    >
      {children}
    </motion.div>
  );
}

