import { createFileRoute } from "@tanstack/react-router";
import { UserHeader } from "@/components/UserHeader";
import { UserFooter } from "@/components/UserFooter";
import { useStore } from "@/lib/store";
import { AboutText } from "@/components/AboutText";

export const Route = createFileRoute("/about")({
  component: AboutPage,
  head: () => ({ meta: [
    { title: "About us — SULTAN AL MISK" },
    { name: "description", content: "Learn about SULTAN AL MISK and our perfumes." },
    { property: "og:title", content: "About us — SULTAN AL MISK" },
    { property: "og:description", content: "Learn about SULTAN AL MISK and our perfumes." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
});

function AboutPage() {
  const site = useStore((s) => s.site);
  const about = site.about;
  return (
    <div className="flex min-h-screen flex-col">
      <UserHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 md:px-6">
        <h1 className="text-center font-serif text-4xl md:text-5xl">About us</h1>
        {about?.trim() && <div className="mt-8"><AboutText text={about} styles={site.aboutStyles} /></div>}
      </main>
      <UserFooter />
    </div>
  );
}
