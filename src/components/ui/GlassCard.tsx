import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';

interface GlassCardProps extends HTMLMotionProps<'div'> {
  variant?: 'default' | 'elevated' | 'subtle';
}

const GlassCard = ({ 
  className, 
  variant = 'default', 
  children, 
  ...props 
}: GlassCardProps) => {
  const variants = {
    default: 'glass-card',
    elevated: 'glass-card shadow-elevated',
    subtle: 'glass-card opacity-80',
  };

  return (
    <motion.div
      className={cn(variants[variant], className)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default GlassCard;
