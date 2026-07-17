import type { Metadata } from "next";
import { INSTAGRAM_HANDLE, INSTAGRAM_PROFILE_URL } from "@/lib/site-config";
import { NewsletterBand } from "@/components/NewsletterBand";

export const metadata: Metadata = {
  title: "My story",
  description: "The why behind the collection.",
  alternates: { canonical: "/about" },
};

// TODO_OWNER: contact address — using a branded placeholder rather than a
// personal inbox until you confirm which address should be public.
const CONTACT_EMAIL = "hello@cookingwithyuri.com";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-reading px-5 py-16 lg:px-8 lg:py-24">
      <div className="mx-auto flex aspect-square w-48 items-center justify-center rounded-card border border-linen bg-flour-deep text-center text-caption text-stone">
        TODO_OWNER_PHOTO
        <br />
        (portrait)
      </div>

      <h1 className="mt-8 font-display text-display-xl text-ink">My story</h1>

      {/* §7.5: ~300 words, owner-supplied. Do not invent biography. */}
      <p className="mt-6 whitespace-pre-line text-body text-slate">
        TODO_OWNER_COPY — replace with Yuri&apos;s ~300-word story: who he is, why this
        collection exists, the place each recipe holds in it.
      </p>

      <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-linen pt-6">
        <a
          href={INSTAGRAM_PROFILE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-body text-terracotta-deep hover:underline"
        >
          {INSTAGRAM_HANDLE}
        </a>
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-body text-terracotta-deep hover:underline">
          {CONTACT_EMAIL}
        </a>
      </div>

      <div className="mt-14">
        <NewsletterBand />
      </div>
    </div>
  );
}
