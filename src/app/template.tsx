"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

/** False until the first page has hydrated: the very first load never fades in. */
let hydrated = false;

export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const [fadeIn] = useState(() => hydrated);

  useEffect(() => {
    hydrated = true;
  }, []);

  // Opacity only: a transform here would become the containing block for the
  // pages' absolute/fixed layers (home portrait, intro overlay) and shift them.
  return (
    <motion.div
      className="flex flex-1 flex-col"
      initial={fadeIn && !reduce ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.9, ease: [0.33, 0, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}
