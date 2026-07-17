"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/motion";

const LINKS = [
  { href: "/recipes", label: "Recipes" },
  { href: "/bakes", label: "Bakes" },
  { href: "/about", label: "My story" },
];

export function Nav() {
  const [open, setOpen] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="sticky top-0 z-30 border-b border-linen bg-flour/90 backdrop-blur">
      <div className="mx-auto flex max-w-content items-center justify-between px-5 py-4 lg:px-8">
        <Link href="/" className="font-display text-h3 text-ink">
          Cooking with Yuri
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-body text-ink hover:text-terracotta-deep">
              {link.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="flex h-11 w-11 items-center justify-center rounded-full text-ink lg:hidden"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
            <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.15 : 0.25 }}
            className="fixed inset-0 z-40 flex flex-col bg-flour lg:hidden"
          >
            <div className="flex items-center justify-between px-5 py-4">
              <span className="font-display text-h3 text-ink">Cooking with Yuri</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="flex h-11 w-11 items-center justify-center rounded-full text-ink"
              >
                ✕
              </button>
            </div>
            <nav className="flex flex-1 flex-col items-start gap-2 px-6 py-8">
              {[{ href: "/", label: "Home" }, ...LINKS].map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
                  animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  transition={{
                    duration: reducedMotion ? 0.15 : 0.5,
                    delay: reducedMotion ? 0 : i * 0.09,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="font-display text-display text-ink"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
