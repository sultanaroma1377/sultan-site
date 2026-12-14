import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { UserHeader } from "@/components/UserHeader";
import { UserFooter } from "@/components/UserFooter";
import { BrandName } from "@/components/BrandName";
import { HeroCarousel } from "@/components/HeroCarousel";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
// Bundled file, not a Lovable CDN pointer: the Netlify copy of the site cannot serve CDN pointer URLs.
import homeBackground from "@/assets/home-background.jpg";

export const Route = createFileRoute("/")({
  component: Storefront,
  head: () => ({
    meta: [
      { title: "SULTAN AL MISK — Perfumes" },
      { name: "description", content: "Explore perfumes from SULTAN AL MISK." },
      { property: "og:title", content: "SULTAN AL MISK — Perfumes" },
      { property: "og:description", content: "Explore perfumes from SULTAN AL MISK." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

function Storefront() {
  const tagline = useStore((s) => s.site.tagline);
  const calendarImage = useStore((s) => s.site.calendarImage);
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen">
      <UserHeader />
      <main>
        {/* The photo always spans the full screen width uncropped; the name sits in the centre of its left half. */}
        <section className="relative">
          <img src={homeBackground} alt="" fetchPriority="high" width={1672} height={941} className="block h-auto w-full" />
          {/* Keeps the name readable over the photo in both designs. */}
          <div aria-hidden="true" className="absolute inset-0 bg-background/25 dark:bg-background/70" />
          <div className="absolute inset-y-0 left-0 grid w-1/2 place-items-center px-2 text-center sm:px-6">
            <div className="relative -top-8 left-8 min-w-0 max-w-full md:-top-16 md:left-16">
              <h1 className="break-words font-brand text-[clamp(1.25rem,5.2vw,5rem)] leading-tight text-brand md:text-[clamp(1.56rem,6.5vw,6.25rem)]"><BrandName /></h1>
              {tagline && <p className="mx-auto mt-[1vw] max-w-xl text-[clamp(0.7rem,1.6vw,1.125rem)] text-muted-foreground md:text-[clamp(0.875rem,2vw,1.41rem)]">{tagline}</p>}
            </div>
          </div>
        </section>

        <div className="pt-8">
          <HeroCarousel />
        </div>

        <div className="mx-auto max-w-6xl px-4 py-10 text-center md:px-6">
          <Button
            onClick={() => navigate({ to: "/products", search: { q: "" } })}
            className="h-auto rounded-md px-8 py-3 text-sm font-medium"
          >
            Browse all perfumes
          </Button>
        </div>
      </main>

      {calendarImage && (
        <Link to="/calendar" className="fixed bottom-4 right-4 z-40 max-w-[9.5rem] rounded-lg border border-primary/40 bg-primary px-3 py-2 text-center text-xs font-semibold leading-snug text-primary-foreground shadow-lg transition-transform hover:scale-105 sm:max-w-none sm:text-sm">
          One page calendar 2027
        </Link>
      )}
      <UserFooter />
    </div>
  );
}
