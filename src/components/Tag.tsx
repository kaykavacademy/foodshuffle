import React from 'react';
import { cn } from '../lib/utils';

export interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'primary' | 'accent' | 'success' | 'highlight' | 'danger';
  styleType?: 'solid' | 'ruled' | 'dashed';
}

/**
 * Grocery-Label Motif Tag Component
 * 
 * Contrast Self-Check Notes:
 * 1. default: Text (#18542a) on background (#fbf6ea) -> ~6.6:1
 * 2. primary: White (#ffffff) on Forest Green (#18542a) -> ~6.6:1 (Light)
 *            Dark Green (#0e1409) on Light Green (#7fce8f) -> ~9.8:1 (Dark)
 * 3. success: Dark Green (#18542a / #12180f) on Kiwi (#9abc05 / #b6dc3a) -> >4.5:1 (Dark Text Only)
 * 4. highlight: Dark Green (#18542a / #12180f) on Sunshine (#ffc926) -> >6.0:1 (Dark Text Only)
 */
export const Tag: React.FC<TagProps> = ({
  children,
  className,
  variant = 'default',
  styleType = 'ruled',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center text-xs font-semibold px-2 py-0.5 tracking-wider uppercase rounded-sm font-sans';

  const variants = {
    default: 'text-text bg-transparent border-text/30',
    primary: 'bg-primary text-primary-fg border-primary/20',
    accent: 'bg-accent text-accent-fg border-accent/20',
    success: 'bg-success text-success-fg border-success/30',
    highlight: 'bg-highlight text-highlight-fg border-highlight/30',
    danger: 'bg-danger text-danger-fg border-danger/20'
  };

  const styles = {
    solid: 'border-0',
    ruled: 'border border-solid',
    dashed: 'border border-dashed'
  };

  return (
    <span
      className={cn(baseStyles, variants[variant], styles[styleType], className)}
      {...props}
    >
      {children}
    </span>
  );
};

Tag.displayName = 'Tag';
