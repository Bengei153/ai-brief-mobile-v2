import React, { useEffect, useRef } from 'react';
import { prefersReducedMotion, stagger } from '../lib/motion';

interface RevealProps extends React.HTMLAttributes<HTMLElement> {
  as?: keyof JSX.IntrinsicElements;
  /** Position in a list, used to stagger siblings that enter together. */
  index?: number;
}

/**
 * Fades and lifts its children in once, when they first scroll into view (transform + opacity only).
 * Content is never hidden if IntersectionObserver is missing or the person prefers reduced motion.
 */
export const Reveal: React.FC<RevealProps> = ({ as = 'div', index = 0, className = '', children, style, ...rest }) => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      el.classList.add('is-in');
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -8% 0px' });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const Tag = as as any;
  return (
    <Tag ref={ref} className={`m-reveal ${className}`} style={{ ...style, ['--m-delay' as any]: `${stagger(index)}ms` }} {...rest}>
      {children}
    </Tag>
  );
};
