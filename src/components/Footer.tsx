import Link from "next/link";
import { INSTAGRAM_HANDLE, INSTAGRAM_PROFILE_URL } from "@/lib/site-config";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/recipes", label: "Recipes" },
  { href: "/bakes", label: "Bakes" },
  { href: "/about", label: "My story" },
];

/** §7.1 item 7 — espresso bg, flour text: nav, Instagram, tiny stamp mark. */
export function Footer() {
  return (
    <footer className="bg-espresso text-flour">
      <div className="mx-auto flex max-w-content flex-col gap-8 px-5 py-12 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <nav className="flex flex-wrap gap-x-6 gap-y-3">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-body hover:underline">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-6">
          <a
            href={INSTAGRAM_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-body hover:underline"
          >
            {INSTAGRAM_HANDLE}
          </a>
          <span className="inline-flex items-center border border-flour/40 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.15em] text-flour/70">
            Cooking with Yuri
          </span>
        </div>
      </div>
    </footer>
  );
}
