import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { observeScrollMotion } from 'portfolio:section-motion';

// Use the site's viewport observer while retaining the reference motion values.
export function viewportMotion(Component: typeof motion.div | typeof motion.button | typeof motion.article) {
  return function ViewportMotion({
    ref, viewport, whileInView, initial, ...props
  }: any) {
    const [node, setNode] = useState<HTMLElement | null>(null);
    const [visible, setVisible] = useState(false);
    const rootMargin = viewport?.margin;
    const threshold = viewport?.amount === 'some' ? 0 : viewport?.amount;
    useEffect(() => {
      if (!node) return;
      return observeScrollMotion(node, setVisible, { rootMargin, threshold });
    }, [node, rootMargin, threshold]);

    const connect = React.useCallback((element: HTMLElement | null) => {
      setNode(element);
      if (typeof ref === 'function') ref(element);
      else if (ref) ref.current = element;
    }, [ref]);
    const Motion = Component as typeof motion.div;
    return <Motion {...props} ref={connect} initial={initial} animate={visible ? whileInView : initial} />;
  };
}

export const ViewportDiv = viewportMotion(motion.div);
export const ViewportButton = viewportMotion(motion.button);

export const ViewportArticle = viewportMotion(motion.article);
