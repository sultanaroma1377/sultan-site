import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { productImage } from '@/lib/product-image';

export function HeroCarousel() {
  const slides = useStore((s) => s.carousel);
  const products = useStore((s) => s.products);
  const sizes = useStore((s) => s.sheetSync.variants);
  const [i, setI] = useState(0);

  const items = slides
    .map((sl) => {
      const p = sl.productId ? products.find((x) => x.id === sl.productId) : undefined;
      return {
        id: sl.id,
        image: sl.image ?? productImage(p, sizes),
        caption: sl.caption ?? p?.name,
        productId: p?.id,
      };
    })
    .filter((x) => x.image || x.caption);

  // Two slides share the screen, so the carousel steps through pairs: one position fewer than slides.
  const positions = Math.max(1, items.length - 1);
  useEffect(() => {
    if (positions < 2) return;
    const t = setInterval(() => setI((v) => (v + 1) % positions), 4000);
    return () => clearInterval(t);
  }, [positions]);

  if (items.length === 0) return null;
  const idx = i % positions;

  return (
    <section className="mx-auto max-w-6xl px-4 pb-6 md:px-6">
      <div className="relative">
        <div className="overflow-hidden">
          <div className={`flex transition-transform duration-700 ease-in-out ${items.length === 1 ? "justify-center" : ""}`} style={{ transform: `translateX(-${idx * 50}%)` }}>
            {items.map((it) => {
              const body = (
                <div className="relative h-full w-full">
                  {it.image ? <img src={it.image} alt={it.caption ?? "Featured"} className="h-full w-full object-cover" /> : <div className="grid h-full w-full place-items-center p-3 text-center font-serif text-xl text-on-gradient sm:text-3xl">{it.caption}</div>}
                  {it.image && it.caption && <div className="absolute inset-x-0 bottom-0 bg-carousel-scrim p-3 sm:p-5"><p className="font-serif text-base text-on-gradient sm:text-2xl">{it.caption}</p>{it.productId && <p className="text-xs text-on-gradient-muted sm:text-sm">Tap to view details</p>}</div>}
                </div>
              );
              return (
                <div key={it.id} className="w-1/2 shrink-0 px-1 sm:px-2">
                  <div className="aspect-[4/3] overflow-hidden rounded-lg border border-border bg-primary-gradient">
                    {it.productId ? <Link to="/product/$id" params={{ id: it.productId }} className="block h-full">{body}</Link> : body}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        {positions > 1 && (
          <>
            <Button
              variant="outline" size="icon" aria-label="Previous"
              onClick={() => setI((v) => (v - 1 + positions) % positions)}
              className="absolute left-2 top-[calc(50%-0.75rem)] grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-border bg-card backdrop-blur-md"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <Button
              variant="outline" size="icon" aria-label="Next"
              onClick={() => setI((v) => (v + 1) % positions)}
              className="absolute right-2 top-[calc(50%-0.75rem)] grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-border bg-card backdrop-blur-md"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
            <div className="mt-3 flex justify-center gap-2">
              {Array.from({ length: positions }, (_, n) => (
                <Button
                  variant="ghost"
                  key={n}
                  aria-label={`Go to slide ${n + 1}`}
                  onClick={() => setI(n)}
                  className={`h-2 min-h-0 p-0 rounded-full transition-all ${n === idx ? "w-6 bg-primary" : "w-2 bg-border"}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
